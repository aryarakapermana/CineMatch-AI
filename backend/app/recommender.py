"""Model loader and content-based recommendation engine for CineMatch AI."""

from __future__ import annotations

import ast
import json
import math
import os
from pathlib import Path
from typing import Any

import joblib
import numpy as np
from sklearn.metrics.pairwise import linear_kernel


DEFAULT_MODEL_PATH = (
    Path(__file__).resolve().parents[2]
    / "machine-learning"
    / "artifacts"
    / "cinematch_model.joblib"
)
DEFAULT_POSTERS_PATH = (
    Path(__file__).resolve().parents[2]
    / "machine-learning"
    / "artifacts"
    / "movie_posters.json"
)
TMDB_POSTER_BASE = "https://image.tmdb.org/t/p/w500"
TMDB_BACKDROP_BASE = "https://image.tmdb.org/t/p/w1280"


def _safe_str(value: Any) -> str:
    if value is None:
        return ""
    if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
        return ""
    text = str(value).strip()
    if text.lower() == "nan":
        return ""
    return text


def _safe_float(value: Any, default: float = 0.0) -> float:
    try:
        num = float(value)
    except (TypeError, ValueError):
        return default
    if not math.isfinite(num):
        return default
    return num


def _safe_int(value: Any, default: int = 0) -> int:
    try:
        num = float(value)
    except (TypeError, ValueError):
        return default
    if not math.isfinite(num):
        return default
    return int(num)


def _safe_str_list(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
        return []
    if isinstance(value, (list, tuple, np.ndarray)):
        return [item for item in (_safe_str(v) for v in value) if item]
    if isinstance(value, str):
        stripped = value.strip()
        if not stripped:
            return []
        if stripped.startswith("[") and stripped.endswith("]"):
            try:
                parsed = ast.literal_eval(stripped)
                if isinstance(parsed, (list, tuple)):
                    return [item for item in (_safe_str(v) for v in parsed) if item]
            except (ValueError, SyntaxError):
                pass
        return [stripped]
    return []


class CineMatchRecommender:
    """In-memory movie catalog and cosine-similarity recommender."""

    def __init__(self, model_path: Path | str | None = None) -> None:
        env_path = os.getenv("CINEMATCH_MODEL_PATH")
        if model_path is not None:
            self.model_path = Path(model_path)
        elif env_path:
            self.model_path = Path(env_path)
        else:
            self.model_path = DEFAULT_MODEL_PATH

        self.is_loaded: bool = False
        self.model_version: str = "unknown"
        self.feature_matrix: Any = None
        self.id_to_index: dict[int, int] = {}
        self._records: list[dict[str, Any]] = []
        self._titles_lower: list[str] = []
        self._directors_lower: list[str] = []
        self._genres_lower: list[list[str]] = []
        self._all_genres: list[str] = []
        self._trending_indices: list[int] = []

        env_posters = os.getenv("CINEMATCH_POSTERS_PATH")
        self.posters_path = Path(env_posters) if env_posters else DEFAULT_POSTERS_PATH

    def _load_posters_map(self) -> dict[str, dict[str, str]]:
        if not self.posters_path.exists():
            return {}
        try:
            data = json.loads(self.posters_path.read_text(encoding="utf-8"))
            return data if isinstance(data, dict) else {}
        except (OSError, json.JSONDecodeError):
            return {}

    def load(self) -> None:
        """Load joblib artifacts into memory and pre-sanitize movie metadata."""
        if not self.model_path.exists():
            raise FileNotFoundError(
                f"Model artifact not found at: {self.model_path}"
            )

        artifacts = joblib.load(self.model_path)
        self.feature_matrix = artifacts["feature_matrix"]
        metadata_df = artifacts["metadata"]
        raw_id_map = artifacts["id_to_index"]
        posters_map = self._load_posters_map()

        self.id_to_index = {int(k): int(v) for k, v in raw_id_map.items()}
        self.model_version = _safe_str(artifacts.get("model_version")) or "1.0.0"

        records: list[dict[str, Any]] = []
        titles_lower: list[str] = []
        directors_lower: list[str] = []
        genres_lower: list[list[str]] = []
        genre_counts: dict[str, int] = {}

        for row in metadata_df.to_dict(orient="records"):
            movie_id = _safe_int(row.get("id"))
            title = _safe_str(row.get("title"))
            director = _safe_str(row.get("director"))
            genres = _safe_str_list(row.get("genres"))
            for g in genres:
                genre_counts[g] = genre_counts.get(g, 0) + 1

            poster_entry = posters_map.get(str(movie_id), {})
            poster_path = _safe_str(poster_entry.get("poster_path"))
            backdrop_path = _safe_str(poster_entry.get("backdrop_path"))

            record = {
                "id": movie_id,
                "title": title,
                "genres": genres,
                "overview": _safe_str(row.get("overview")),
                "release_date": _safe_str(row.get("release_date")),
                "vote_average": round(_safe_float(row.get("vote_average")), 4),
                "vote_count": _safe_int(row.get("vote_count")),
                "popularity": round(_safe_float(row.get("popularity")), 4),
                "director": director,
                "cast": _safe_str_list(row.get("cast")),
                "poster_path": poster_path,
                "backdrop_path": backdrop_path,
                "poster_url": f"{TMDB_POSTER_BASE}{poster_path}" if poster_path else "",
                "backdrop_url": f"{TMDB_BACKDROP_BASE}{backdrop_path}" if backdrop_path else "",
            }
            records.append(record)
            titles_lower.append(title.lower())
            directors_lower.append(director.lower())
            genres_lower.append([g.lower() for g in genres])

        self._records = records
        self._titles_lower = titles_lower
        self._directors_lower = directors_lower
        self._genres_lower = genres_lower
        self._all_genres = [
            g for g, _ in sorted(genre_counts.items(), key=lambda kv: (-kv[1], kv[0]))
        ]
        self._trending_indices = sorted(
            range(len(records)),
            key=lambda i: records[i]["popularity"],
            reverse=True,
        )
        self.is_loaded = True

    @property
    def total_movies(self) -> int:
        return len(self._records)

    def _ensure_loaded(self) -> None:
        if not self.is_loaded:
            raise RuntimeError("Recommender model is not loaded.")

    def get_genres(self) -> list[str]:
        self._ensure_loaded()
        return list(self._all_genres)

    def get_movies(
        self, page: int = 1, limit: int = 20, genre: str | None = None
    ) -> dict[str, Any]:
        self._ensure_loaded()
        if genre and genre.strip():
            target = genre.strip().lower()
            pool = [
                self._records[i]
                for i in self._trending_indices
                if target in self._genres_lower[i]
            ]
        else:
            pool = [self._records[i] for i in self._trending_indices]

        total = len(pool)
        total_pages = math.ceil(total / limit) if total > 0 else 0
        start = (page - 1) * limit
        end = start + limit
        return {
            "total": total,
            "page": page,
            "limit": limit,
            "total_pages": total_pages,
            "items": pool[start:end],
        }

    def get_movie_by_id(self, movie_id: int) -> dict[str, Any] | None:
        self._ensure_loaded()
        idx = self.id_to_index.get(movie_id)
        if idx is None or idx < 0 or idx >= len(self._records):
            return None
        return self._records[idx]

    def search_movies(self, query: str, limit: int = 10) -> list[dict[str, Any]]:
        """Case-insensitive search across title, director, and genres (title prioritized)."""
        self._ensure_loaded()
        q_norm = query.strip().lower()
        if not q_norm:
            return []

        scored_matches: list[tuple[int, float, int]] = []
        for idx, title_lower in enumerate(self._titles_lower):
            rank: int | None = None
            if title_lower == q_norm:
                rank = 0
            elif title_lower.startswith(q_norm):
                rank = 1
            elif q_norm in title_lower:
                rank = 2
            elif q_norm in self._directors_lower[idx]:
                rank = 3
            elif any(q_norm in g for g in self._genres_lower[idx]):
                rank = 4

            if rank is not None:
                scored_matches.append((rank, -self._records[idx]["popularity"], idx))

        scored_matches.sort(key=lambda item: (item[0], item[1]))
        return [self._records[idx] for _, _, idx in scored_matches[:limit]]

    def get_trending(self, limit: int = 20) -> list[dict[str, Any]]:
        self._ensure_loaded()
        return [self._records[i] for i in self._trending_indices[:limit]]

    def recommend(self, movie_id: int, top_n: int = 10) -> dict[str, Any] | None:
        self._ensure_loaded()
        idx = self.id_to_index.get(movie_id)
        if idx is None or idx < 0 or idx >= len(self._records):
            return None

        scores = linear_kernel(
            self.feature_matrix[idx], self.feature_matrix
        ).flatten()

        # Partition only the top_n + 1 candidates instead of sorting the full 4,803-element array
        n_candidates = min(len(scores), top_n + 1)
        if n_candidates >= len(scores):
            candidate_indices = np.argsort(scores)[::-1]
        else:
            top_slice = np.argpartition(scores, -n_candidates)[-n_candidates:]
            candidate_indices = top_slice[np.argsort(scores[top_slice])[::-1]]

        recommendations: list[dict[str, Any]] = []

        for candidate_idx in candidate_indices:
            candidate_int = int(candidate_idx)
            if candidate_int == idx:
                continue

            raw_score = float(scores[candidate_int])
            if not math.isfinite(raw_score):
                safe_score = 0.0
            else:
                safe_score = min(1.0, max(0.0, raw_score))

            movie = dict(self._records[candidate_int])
            movie["similarity_score"] = round(safe_score, 4)
            recommendations.append(movie)

            if len(recommendations) >= top_n:
                break

        source = self._records[idx]
        return {
            "source_movie_id": source["id"],
            "source_title": source["title"],
            "total": len(recommendations),
            "items": recommendations,
        }
