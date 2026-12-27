"""Stream HenryWaltson/TMDB-IMDB-Movies-Dataset to extract poster_path & backdrop_path
for all 4,803 movies in CineMatch AI and save to machine-learning/artifacts/movie_posters.json.
"""

from __future__ import annotations

import csv
import io
import json
import sys
import urllib.request
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = BACKEND_DIR.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.recommender import CineMatchRecommender  # noqa: E402

DATASET_URL = (
    "https://huggingface.co/datasets/HenryWaltson/TMDB-IMDB-Movies-Dataset/"
    "resolve/main/TMDB%20%20IMDB%20Movies%20Dataset.csv"
)
OUTPUT_PATH = PROJECT_ROOT / "machine-learning" / "artifacts" / "movie_posters.json"


def _clean_path(val: str | None) -> str:
    if not val:
        return ""
    s = val.strip()
    return s if s.startswith("/") else ""


def main() -> None:
    recommender = CineMatchRecommender()
    recommender.load()
    target_ids = set(recommender.id_to_index.keys())
    total_targets = len(target_ids)
    print(f"Target movies to match: {total_targets}")

    posters: dict[str, dict[str, str]] = {}
    req = urllib.request.Request(
        DATASET_URL,
        headers={"User-Agent": "CineMatch-AI/1.0"},
    )

    rows_scanned = 0
    with urllib.request.urlopen(req, timeout=180) as resp:
        text_stream = io.TextIOWrapper(resp, encoding="utf-8", errors="replace", newline="")
        reader = csv.DictReader(text_stream)
        for row in reader:
            rows_scanned += 1
            raw_id = row.get("id", "").strip()
            if not raw_id.isdigit():
                continue
            movie_id = int(raw_id)
            if movie_id not in target_ids:
                continue

            poster_path = _clean_path(row.get("poster_path"))
            backdrop_path = _clean_path(row.get("backdrop_path"))
            if poster_path or backdrop_path:
                posters[str(movie_id)] = {
                    "poster_path": poster_path,
                    "backdrop_path": backdrop_path,
                }

            if len(posters) >= total_targets:
                break

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(
        json.dumps(posters, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    with_poster = sum(1 for v in posters.values() if v.get("poster_path"))
    with_backdrop = sum(1 for v in posters.values() if v.get("backdrop_path"))
    print(
        f"Scanned {rows_scanned:,} rows -> Matched {len(posters)} / {total_targets} "
        f"({len(posters) / total_targets * 100:.2f}%)"
    )
    print(f"  With poster_path  : {with_poster}")
    print(f"  With backdrop_path: {with_backdrop}")
    print(f"Saved to {OUTPUT_PATH} ({OUTPUT_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
