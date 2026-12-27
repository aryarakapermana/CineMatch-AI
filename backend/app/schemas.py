"""Pydantic request and response schemas for CineMatch AI API."""

import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class HealthResponse(BaseModel):
    status: str = Field(..., examples=["ok"])
    model_loaded: bool
    total_movies: int
    model_version: str
    database_backend: str = "mysql"
    database_connected: bool = True


class MovieDetail(BaseModel):
    id: int
    title: str
    genres: list[str]
    overview: str
    release_date: str
    vote_average: float
    vote_count: int
    popularity: float
    director: str
    cast: list[str]
    poster_path: str = ""
    backdrop_path: str = ""
    poster_url: str = ""
    backdrop_url: str = ""


class RecommendedMovie(MovieDetail):
    similarity_score: float = Field(..., ge=0.0, le=1.0)


class PaginatedMoviesResponse(BaseModel):
    total: int
    page: int
    limit: int
    total_pages: int
    items: list[MovieDetail]


class MovieSearchResponse(BaseModel):
    query: str
    total: int
    items: list[MovieDetail]


class RecommendationResponse(BaseModel):
    source_movie_id: int
    source_title: str
    total: int
    items: list[RecommendedMovie]


class TrendingResponse(BaseModel):
    total: int
    items: list[MovieDetail]


class GenresResponse(BaseModel):
    total: int
    items: list[str]


# --- Auth & User Schemas ---


class SignUpRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=191)
    password: str = Field(..., min_length=8, max_length=128)
    preferred_language: Literal["en", "id"] = "en"

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        cleaned = v.strip().lower()
        if not EMAIL_PATTERN.match(cleaned):
            raise ValueError("Please enter a valid email address.")
        return cleaned

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v.strip()) < 8:
            raise ValueError("Password must be at least 8 non-space characters.")
        return v


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=191)
    password: str = Field(..., min_length=1, max_length=128)


class LanguageUpdateRequest(BaseModel):
    preferred_language: Literal["en", "id"]


class UserPublic(BaseModel):
    id: int
    full_name: str
    email: str
    preferred_language: str
    created_at: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic


# --- Watchlist Schemas ---


class WatchlistItem(MovieDetail):
    added_at: str


class WatchlistResponse(BaseModel):
    total: int
    items: list[WatchlistItem]


class WatchlistMutationResponse(BaseModel):
    movie_id: int
    in_watchlist: bool
    total: int
