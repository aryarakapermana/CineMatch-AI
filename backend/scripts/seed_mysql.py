"""Optional CLI script to seed all 4,803 movies directly into a running MySQL server."""

from __future__ import annotations

import json
import sys
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))
load_dotenv(BACKEND_DIR / ".env")

from app.database import DatabaseManager  # noqa: E402
from app.recommender import CineMatchRecommender  # noqa: E402


def main() -> None:
    db = DatabaseManager()
    db.mode = "mysql"
    db.connect()

    recommender = CineMatchRecommender()
    recommender.load()

    sql = """
        INSERT INTO movies
            (id, title, genres, overview, release_date, vote_average, vote_count, popularity, director, cast_list, poster_path, backdrop_path)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE
            title = VALUES(title),
            genres = VALUES(genres),
            overview = VALUES(overview),
            release_date = VALUES(release_date),
            vote_average = VALUES(vote_average),
            vote_count = VALUES(vote_count),
            popularity = VALUES(popularity),
            director = VALUES(director),
            cast_list = VALUES(cast_list),
            poster_path = VALUES(poster_path),
            backdrop_path = VALUES(backdrop_path)
    """

    rows = [
        (
            m["id"],
            m["title"],
            json.dumps(m["genres"], ensure_ascii=False),
            m["overview"],
            m["release_date"],
            m["vote_average"],
            m["vote_count"],
            m["popularity"],
            m["director"],
            json.dumps(m["cast"], ensure_ascii=False),
            m.get("poster_path", ""),
            m.get("backdrop_path", ""),
        )
        for m in recommender._records
    ]

    with db._mysql_conn() as conn:
        with conn.cursor() as cur:
            cur.executemany(sql, rows)

    print(f"Seeded {len(rows)} movies into MySQL database '{db.database}'.")


if __name__ == "__main__":
    main()
