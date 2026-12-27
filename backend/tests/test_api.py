"""Automated API, recommender, auth, watchlist, and SQL dump tests for CineMatch AI."""

from __future__ import annotations

import math
import os
import time
from pathlib import Path

import pytest
from fastapi.testclient import TestClient


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    tmp_db = tmp_path_factory.mktemp("cinematch_db") / "test_cinematch.db"
    os.environ["DB_MODE"] = "sqlite"
    os.environ["SQLITE_FALLBACK_PATH"] = str(tmp_db)

    from app.main import app

    with TestClient(app) as test_client:
        yield test_client


def test_health(client: TestClient) -> None:
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["model_loaded"] is True
    assert data["total_movies"] == 4803
    assert data["model_version"] == "1.0.0"
    assert data["database_connected"] is True


def test_movies_pagination_and_genre_filter(client: TestClient) -> None:
    resp = client.get("/movies", params={"page": 1, "limit": 20})
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 4803
    assert data["page"] == 1
    assert data["limit"] == 20
    assert data["total_pages"] == math.ceil(4803 / 20)
    assert len(data["items"]) == 20

    genres_resp = client.get("/genres")
    assert genres_resp.status_code == 200
    assert "Science Fiction" in genres_resp.json()["items"]

    scifi_resp = client.get("/movies", params={"page": 1, "limit": 6, "genre": "Science Fiction"})
    assert scifi_resp.status_code == 200
    scifi_items = scifi_resp.json()["items"]
    assert len(scifi_items) == 6
    assert all("Science Fiction" in m["genres"] for m in scifi_items)


def test_movies_search_title_director_and_genre(client: TestClient) -> None:
    resp = client.get("/movies/search", params={"q": "iNtErStElLaR", "limit": 10})
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] >= 1
    assert data["items"][0]["id"] == 157336
    assert data["items"][0]["title"] == "Interstellar"

    # Search by director
    dir_resp = client.get("/movies/search", params={"q": "Christopher Nolan", "limit": 5})
    assert dir_resp.status_code == 200
    assert dir_resp.json()["total"] >= 1
    assert any(m["title"] == "Interstellar" for m in dir_resp.json()["items"])

    # Missing or blank query
    assert client.get("/movies/search").status_code == 422
    assert client.get("/movies/search", params={"q": "   "}).status_code == 422


def test_movie_detail_and_404(client: TestClient) -> None:
    resp = client.get("/movies/157336")
    assert resp.status_code == 200
    movie = resp.json()
    assert movie["id"] == 157336
    assert movie["title"] == "Interstellar"
    assert movie["director"] == "Christopher Nolan"
    assert isinstance(movie["genres"], list) and len(movie["genres"]) > 0
    assert isinstance(movie["cast"], list) and len(movie["cast"]) > 0
    assert movie["poster_url"].startswith("https://image.tmdb.org/t/p/w500/")
    assert movie["backdrop_url"].startswith("https://image.tmdb.org/t/p/w1280/")

    not_found = client.get("/movies/999999999")
    assert not_found.status_code == 404


def test_recommend_interstellar_accuracy_exclusion_and_latency(client: TestClient) -> None:
    start = time.perf_counter()
    resp = client.get("/recommend/157336", params={"top_n": 10})
    elapsed_ms = (time.perf_counter() - start) * 1000

    assert resp.status_code == 200
    assert elapsed_ms < 200, f"Recommendation took {elapsed_ms:.2f}ms (>= 200ms)"

    data = resp.json()
    assert data["source_movie_id"] == 157336
    assert data["source_title"] == "Interstellar"
    assert data["total"] == 10

    items = data["items"]
    assert len(items) == 10
    assert all(item["id"] != 157336 for item in items)

    top_5_titles = [item["title"] for item in items[:5]]
    assert top_5_titles == [
        "Inception",
        "The Martian",
        "Silent Running",
        "Stargate: The Ark of Truth",
        "A.I. Artificial Intelligence",
    ]

    scores = [item["similarity_score"] for item in items]
    assert scores == sorted(scores, reverse=True)
    for score in scores:
        assert 0.0 <= score <= 1.0
        assert round(score, 4) == score

    assert client.get("/recommend/999999999").status_code == 404


def test_trending_sorted_by_popularity_desc(client: TestClient) -> None:
    resp = client.get("/trending", params={"limit": 20})
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 20
    pops = [item["popularity"] for item in data["items"]]
    assert pops == sorted(pops, reverse=True)


def test_auth_and_watchlist_flow(client: TestClient) -> None:
    # Unauthenticated watchlist access should fail with 401
    assert client.get("/watchlist").status_code == 401

    # Sign up
    signup_resp = client.post(
        "/auth/signup",
        json={
            "full_name": "Arga Cinema",
            "email": "arga@example.com",
            "password": "password123",
            "preferred_language": "id",
        },
    )
    assert signup_resp.status_code == 201
    auth_data = signup_resp.json()
    assert auth_data["token_type"] == "bearer"
    assert auth_data["user"]["email"] == "arga@example.com"
    assert auth_data["user"]["preferred_language"] == "id"
    token = auth_data["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Duplicate signup returns 409
    dup_resp = client.post(
        "/auth/signup",
        json={
            "full_name": "Arga Duplicate",
            "email": "arga@example.com",
            "password": "password123",
        },
    )
    assert dup_resp.status_code == 409

    # Wrong password returns 401
    bad_login = client.post(
        "/auth/login",
        json={"email": "arga@example.com", "password": "wrongpassword"},
    )
    assert bad_login.status_code == 401

    # Whitespace-only signup fields rejected with 422
    blank_signup = client.post(
        "/auth/signup",
        json={
            "full_name": "   ",
            "email": "blank@example.com",
            "password": "        ",
        },
    )
    assert blank_signup.status_code == 422

    # Valid login returns token
    good_login = client.post(
        "/auth/login",
        json={"email": "arga@example.com", "password": "password123"},
    )
    assert good_login.status_code == 200
    assert good_login.json()["user"]["full_name"] == "Arga Cinema"

    # /auth/me & language update
    me_resp = client.get("/auth/me", headers=headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "arga@example.com"

    lang_resp = client.patch(
        "/auth/me/language",
        json={"preferred_language": "en"},
        headers=headers,
    )
    assert lang_resp.status_code == 200
    assert lang_resp.json()["preferred_language"] == "en"

    # Watchlist add / get / delete
    add_1 = client.post("/watchlist/157336", headers=headers)
    assert add_1.status_code == 200
    assert add_1.json() == {"movie_id": 157336, "in_watchlist": True, "total": 1}

    add_2 = client.post("/watchlist/27205", headers=headers)
    assert add_2.status_code == 200
    assert add_2.json()["total"] == 2

    # Idempotent add
    add_dup = client.post("/watchlist/157336", headers=headers)
    assert add_dup.status_code == 200
    assert add_dup.json()["total"] == 2

    # Unknown movie returns 404
    assert client.post("/watchlist/999999999", headers=headers).status_code == 404

    wl = client.get("/watchlist", headers=headers)
    assert wl.status_code == 200
    wl_data = wl.json()
    assert wl_data["total"] == 2
    assert {item["id"] for item in wl_data["items"]} == {157336, 27205}

    rem = client.delete("/watchlist/157336", headers=headers)
    assert rem.status_code == 200
    assert rem.json() == {"movie_id": 157336, "in_watchlist": False, "total": 1}


def test_cors_headers(client: TestClient) -> None:
    for origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
        resp = client.options(
            "/health",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "GET",
            },
        )
        assert resp.status_code == 200
        assert resp.headers.get("access-control-allow-origin") == origin


def test_mysql_dump_artifacts_generated() -> None:
    db_dir = Path(__file__).resolve().parents[2] / "database"
    full_sql = db_dir / "cinematch_ai.sql"
    gz_sql = db_dir / "cinematch_ai.sql.gz"
    schema_sql = db_dir / "schema_only.sql"

    assert full_sql.exists() and full_sql.stat().st_size > 1_000_000
    assert gz_sql.exists() and gz_sql.stat().st_size > 200_000
    assert schema_sql.exists()

    head = full_sql.read_text(encoding="utf-8")[:4000]
    assert "CREATE DATABASE IF NOT EXISTS `cinematch_ai`" in head
    assert "CREATE TABLE `users`" in head
    assert "CREATE TABLE `movies`" in head
    assert "`poster_path`" in head
    assert "`backdrop_path`" in head
    assert "CREATE TABLE `watchlist`" in head
    assert "CREATE TABLE `recommendation_history`" in head
