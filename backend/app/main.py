"""FastAPI application entry point for CineMatch AI."""

from __future__ import annotations

import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Literal

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware

from app.database import DatabaseManager, DuplicateEmailError
from app.recommender import CineMatchRecommender
from app.schemas import (
    AuthResponse,
    GenresResponse,
    HealthResponse,
    LanguageUpdateRequest,
    LoginRequest,
    MovieDetail,
    MovieSearchResponse,
    PaginatedMoviesResponse,
    RecommendationResponse,
    SignUpRequest,
    TrendingResponse,
    UserPublic,
    WatchlistItem,
    WatchlistMutationResponse,
    WatchlistResponse,
)
from app.security import create_access_token, decode_access_token, hash_password, verify_password
from app.translator import localize_movies

load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def _get_cors_origins() -> list[str]:
    extra = os.getenv("CORS_ORIGINS", "").strip()
    if extra:
        return [origin.strip() for origin in extra.split(",") if origin.strip()]
    return [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]


@asynccontextmanager
async def lifespan(app: FastAPI):
    recommender = CineMatchRecommender()
    recommender.load()
    app.state.recommender = recommender

    db = DatabaseManager()
    db.connect()
    app.state.db = db
    yield


app = FastAPI(
    title="CineMatch AI API",
    description="Content-Based Movie Recommendation API powered by TF-IDF + Cosine Similarity & MySQL.",
    version="1.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_cors_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)


def _get_recommender(request: Request) -> CineMatchRecommender:
    recommender: CineMatchRecommender | None = getattr(
        request.app.state, "recommender", None
    )
    if recommender is None or not recommender.is_loaded:
        raise HTTPException(
            status_code=503, detail="Recommendation model is not loaded."
        )
    return recommender


def _get_db(request: Request) -> DatabaseManager:
    db: DatabaseManager | None = getattr(request.app.state, "db", None)
    if db is None or not db.connected:
        raise HTTPException(
            status_code=503, detail="Database service is unavailable."
        )
    return db


def _extract_optional_user(
    request: Request,
    authorization: str | None = Header(default=None),
) -> dict[str, Any] | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization[7:].strip()
    payload = decode_access_token(token)
    if not payload or not payload.get("sub"):
        return None
    db = _get_db(request)
    try:
        user_id = int(payload["sub"])
    except (TypeError, ValueError):
        return None
    return db.get_user_by_id(user_id)


def _require_current_user(
    request: Request,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    user = _extract_optional_user(request, authorization)
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required. Please log in.",
        )
    return user


# --- System ---


@app.get("/health", response_model=HealthResponse, tags=["System"])
def health_check(request: Request) -> HealthResponse:
    recommender: CineMatchRecommender | None = getattr(
        request.app.state, "recommender", None
    )
    db: DatabaseManager | None = getattr(request.app.state, "db", None)
    loaded = bool(recommender and recommender.is_loaded)
    db_connected = bool(db and db.connected)
    return HealthResponse(
        status="ok" if loaded else "degraded",
        model_loaded=loaded,
        total_movies=recommender.total_movies if loaded and recommender else 0,
        model_version=recommender.model_version if loaded and recommender else "unknown",
        database_backend=db.backend if db else "uninitialized",
        database_connected=db_connected,
    )


# --- Movies & Recommendations ---


@app.get("/genres", response_model=GenresResponse, tags=["Movies"])
def list_genres(request: Request) -> GenresResponse:
    recommender = _get_recommender(request)
    genres = recommender.get_genres()
    return GenresResponse(total=len(genres), items=genres)


@app.get("/movies", response_model=PaginatedMoviesResponse, tags=["Movies"])
def list_movies(
    request: Request,
    page: int = Query(1, ge=1, description="Page number (1-indexed)"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    genre: str | None = Query(None, description="Optional genre filter"),
    lang: Literal["en", "id"] = Query("en", description="Overview language"),
) -> PaginatedMoviesResponse:
    recommender = _get_recommender(request)
    data = recommender.get_movies(page=page, limit=limit, genre=genre)
    data["items"] = localize_movies(data["items"], lang)
    return PaginatedMoviesResponse(**data)


@app.get("/movies/search", response_model=MovieSearchResponse, tags=["Movies"])
def search_movies(
    request: Request,
    q: str = Query(..., min_length=1, description="Case-insensitive search by title, genre, or director"),
    limit: int = Query(10, ge=1, le=50, description="Maximum number of results"),
    lang: Literal["en", "id"] = Query("en", description="Overview language"),
) -> MovieSearchResponse:
    cleaned = q.strip()
    if not cleaned:
        raise HTTPException(status_code=422, detail="Query parameter 'q' cannot be blank.")
    recommender = _get_recommender(request)
    items = localize_movies(recommender.search_movies(query=cleaned, limit=limit), lang)
    return MovieSearchResponse(query=cleaned, total=len(items), items=items)


@app.get("/movies/{movie_id}", response_model=MovieDetail, tags=["Movies"])
def get_movie_detail(
    request: Request,
    movie_id: int,
    lang: Literal["en", "id"] = Query("en", description="Overview language"),
) -> MovieDetail:
    recommender = _get_recommender(request)
    movie = recommender.get_movie_by_id(movie_id)
    if movie is None:
        raise HTTPException(
            status_code=404, detail=f"Movie with id {movie_id} not found."
        )
    localized = localize_movies([movie], lang)[0]
    return MovieDetail(**localized)


@app.get("/recommend/{movie_id}", response_model=RecommendationResponse, tags=["Recommendations"])
def recommend_movies(
    request: Request,
    movie_id: int,
    top_n: int = Query(10, ge=1, le=50, description="Number of similar movies to return"),
    lang: Literal["en", "id"] = Query("en", description="Overview language"),
    current_user: dict[str, Any] | None = Depends(_extract_optional_user),
) -> RecommendationResponse:
    recommender = _get_recommender(request)
    result = recommender.recommend(movie_id=movie_id, top_n=top_n)
    if result is None:
        raise HTTPException(
            status_code=404, detail=f"Movie with id {movie_id} not found."
        )

    db: DatabaseManager | None = getattr(request.app.state, "db", None)
    source_movie = recommender.get_movie_by_id(movie_id)
    if db and db.connected and source_movie:
        db.log_recommendation(
            source_movie=source_movie,
            top_n=top_n,
            user_id=current_user["id"] if current_user else None,
        )

    result["items"] = localize_movies(result["items"], lang)
    return RecommendationResponse(**result)


@app.get("/trending", response_model=TrendingResponse, tags=["Movies"])
def get_trending_movies(
    request: Request,
    limit: int = Query(20, ge=1, le=100, description="Number of trending movies to return"),
    lang: Literal["en", "id"] = Query("en", description="Overview language"),
) -> TrendingResponse:
    recommender = _get_recommender(request)
    items = localize_movies(recommender.get_trending(limit=limit), lang)
    return TrendingResponse(total=len(items), items=items)


# --- Authentication (MySQL `users` table) ---


@app.post("/auth/signup", response_model=AuthResponse, status_code=201, tags=["Auth"])
def signup(request: Request, body: SignUpRequest) -> AuthResponse:
    db = _get_db(request)
    pw_hash = hash_password(body.password)
    try:
        user = db.create_user(
            full_name=body.full_name,
            email=body.email,
            password_hash=pw_hash,
            preferred_language=body.preferred_language,
        )
    except DuplicateEmailError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

    token = create_access_token(user_id=user["id"], email=user["email"])
    return AuthResponse(access_token=token, user=UserPublic(**user))


@app.post("/auth/login", response_model=AuthResponse, tags=["Auth"])
def login(request: Request, body: LoginRequest) -> AuthResponse:
    db = _get_db(request)
    record = db.get_user_with_password_by_email(body.email)
    if not record or not verify_password(body.password, record["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    user = {k: v for k, v in record.items() if k != "password_hash"}
    token = create_access_token(user_id=user["id"], email=user["email"])
    return AuthResponse(access_token=token, user=UserPublic(**user))


@app.get("/auth/me", response_model=UserPublic, tags=["Auth"])
def get_me(current_user: dict[str, Any] = Depends(_require_current_user)) -> UserPublic:
    return UserPublic(**current_user)


@app.patch("/auth/me/language", response_model=UserPublic, tags=["Auth"])
def update_my_language(
    request: Request,
    body: LanguageUpdateRequest,
    current_user: dict[str, Any] = Depends(_require_current_user),
) -> UserPublic:
    db = _get_db(request)
    updated = db.update_user_language(current_user["id"], body.preferred_language)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found.")
    return UserPublic(**updated)


# --- Watchlist (MySQL `watchlist` table) ---


@app.get("/watchlist", response_model=WatchlistResponse, tags=["Watchlist"])
def get_watchlist(
    request: Request,
    lang: Literal["en", "id"] = Query("en", description="Overview language"),
    current_user: dict[str, Any] = Depends(_require_current_user),
) -> WatchlistResponse:
    db = _get_db(request)
    recommender = _get_recommender(request)
    entries = db.get_watchlist_entries(current_user["id"])

    raw_movies: list[dict[str, Any]] = []
    added_at_by_id: dict[int, str] = {}
    for entry in entries:
        movie = recommender.get_movie_by_id(entry["movie_id"])
        if movie is not None:
            raw_movies.append(movie)
            added_at_by_id[int(movie["id"])] = entry["added_at"]

    localized_movies = localize_movies(raw_movies, lang)
    items = [
        WatchlistItem(**movie, added_at=added_at_by_id[int(movie["id"])])
        for movie in localized_movies
    ]
    return WatchlistResponse(total=len(items), items=items)


@app.post("/watchlist/{movie_id}", response_model=WatchlistMutationResponse, tags=["Watchlist"])
def add_watchlist_item(
    request: Request,
    movie_id: int,
    current_user: dict[str, Any] = Depends(_require_current_user),
) -> WatchlistMutationResponse:
    recommender = _get_recommender(request)
    movie = recommender.get_movie_by_id(movie_id)
    if movie is None:
        raise HTTPException(
            status_code=404, detail=f"Movie with id {movie_id} not found."
        )

    db = _get_db(request)
    db.add_to_watchlist(current_user["id"], movie)
    total = db.count_watchlist(current_user["id"])
    return WatchlistMutationResponse(
        movie_id=movie_id,
        in_watchlist=True,
        total=total,
    )


@app.delete("/watchlist/{movie_id}", response_model=WatchlistMutationResponse, tags=["Watchlist"])
def remove_watchlist_item(
    request: Request,
    movie_id: int,
    current_user: dict[str, Any] = Depends(_require_current_user),
) -> WatchlistMutationResponse:
    db = _get_db(request)
    db.remove_from_watchlist(current_user["id"], movie_id)
    total = db.count_watchlist(current_user["id"])
    return WatchlistMutationResponse(
        movie_id=movie_id,
        in_watchlist=False,
        total=total,
    )
