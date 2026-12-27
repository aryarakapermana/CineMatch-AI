"""Generate phpMyAdmin-ready MySQL dump files for CineMatch AI.

Produces:
  - database/schema_only.sql        (tables + demo user)
  - database/cinematch_ai.sql       (tables + all 4,803 movies + demo user + 2 watchlist items)
  - database/cinematch_ai.sql.gz    (gzipped version for phpMyAdmin with 2MB upload limits)
"""

from __future__ import annotations

import gzip
import json
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = BACKEND_DIR.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.recommender import CineMatchRecommender  # noqa: E402
from app.security import hash_password  # noqa: E402


def sql_escape(value: str) -> str:
    escaped = (
        value.replace("\\", "\\\\")
        .replace("'", "\\'")
        .replace("\r", "\\r")
        .replace("\n", "\\n")
        .replace("\x00", "")
    )
    return f"'{escaped}'"


SCHEMA_SQL = """-- ============================================================================
-- CineMatch AI — MySQL Database Dump (phpMyAdmin Ready)
-- Compatible with MySQL 5.7+, MySQL 8.0+, and MariaDB 10.2+ (XAMPP / Laragon)
-- ============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `cinematch_ai`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cinematch_ai`;

DROP TABLE IF EXISTS `recommendation_history`;
DROP TABLE IF EXISTS `watchlist`;
DROP TABLE IF EXISTS `movies`;
DROP TABLE IF EXISTS `users`;

-- ----------------------------------------------------------------------------
-- Table: users (Authentication & User Language Preference)
-- ----------------------------------------------------------------------------
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `preferred_language` ENUM('en', 'id') NOT NULL DEFAULT 'en',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table: movies (TMDB 5000 Catalog — 4,803 Movies)
-- ----------------------------------------------------------------------------
CREATE TABLE `movies` (
  `id` INT UNSIGNED NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `genres` TEXT NOT NULL,
  `overview` TEXT NULL,
  `release_date` VARCHAR(20) NOT NULL DEFAULT '',
  `vote_average` DECIMAL(4,2) NOT NULL DEFAULT 0.00,
  `vote_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `popularity` DECIMAL(10,4) NOT NULL DEFAULT 0.0000,
  `director` VARCHAR(191) NOT NULL DEFAULT '',
  `cast_list` TEXT NOT NULL,
  `poster_path` VARCHAR(255) NOT NULL DEFAULT '',
  `backdrop_path` VARCHAR(255) NOT NULL DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_movies_title` (`title`(191)),
  KEY `idx_movies_popularity` (`popularity`),
  KEY `idx_movies_vote_average` (`vote_average`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table: watchlist (Saved Movies per User)
-- ----------------------------------------------------------------------------
CREATE TABLE `watchlist` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `movie_id` INT UNSIGNED NOT NULL,
  `added_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_watchlist_user_movie` (`user_id`, `movie_id`),
  KEY `idx_watchlist_user_added` (`user_id`, `added_at`),
  CONSTRAINT `fk_watchlist_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_watchlist_movie`
    FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table: recommendation_history (AI Match Query Log)
-- ----------------------------------------------------------------------------
CREATE TABLE `recommendation_history` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `source_movie_id` INT UNSIGNED NOT NULL,
  `top_n` TINYINT UNSIGNED NOT NULL DEFAULT 10,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_rec_history_user_created` (`user_id`, `created_at`),
  CONSTRAINT `fk_rec_history_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_rec_history_movie`
    FOREIGN KEY (`source_movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
"""


def main() -> None:
    db_dir = PROJECT_ROOT / "database"
    db_dir.mkdir(parents=True, exist_ok=True)

    # Deterministic demo account: demo@cinematch.ai / cinematch123
    demo_salt = b"cinematch_demo_1"
    demo_hash = hash_password("cinematch123", salt=demo_salt)

    demo_user_sql = (
        "\n-- ----------------------------------------------------------------------------\n"
        "-- Demo User Account (Email: demo@cinematch.ai | Password: cinematch123)\n"
        "-- ----------------------------------------------------------------------------\n"
        "INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `preferred_language`) VALUES\n"
        f"(1, 'CineMatch Demo', 'demo@cinematch.ai', {sql_escape(demo_hash)}, 'en');\n"
    )

    schema_only_path = db_dir / "schema_only.sql"
    schema_only_path.write_text(
        SCHEMA_SQL + demo_user_sql + "\nSET FOREIGN_KEY_CHECKS = 1;\n",
        encoding="utf-8",
    )

    recommender = CineMatchRecommender()
    recommender.load()
    records = recommender._records

    chunks: list[str] = [
        SCHEMA_SQL,
        demo_user_sql,
        "\n-- ----------------------------------------------------------------------------\n",
        f"-- Seed Movies Catalog ({len(records)} Movies from TMDB 5000)\n",
        "-- ----------------------------------------------------------------------------\n",
    ]

    batch_size = 100
    for start in range(0, len(records), batch_size):
        batch = records[start : start + batch_size]
        rows_sql: list[str] = []
        for m in batch:
            genres_json = json.dumps(m["genres"], ensure_ascii=False)
            cast_json = json.dumps(m["cast"], ensure_ascii=False)
            rows_sql.append(
                "("
                f"{int(m['id'])}, "
                f"{sql_escape(m['title'])}, "
                f"{sql_escape(genres_json)}, "
                f"{sql_escape(m['overview'])}, "
                f"{sql_escape(m['release_date'])}, "
                f"{float(m['vote_average']):.2f}, "
                f"{int(m['vote_count'])}, "
                f"{float(m['popularity']):.4f}, "
                f"{sql_escape(m['director'])}, "
                f"{sql_escape(cast_json)}, "
                f"{sql_escape(m.get('poster_path', ''))}, "
                f"{sql_escape(m.get('backdrop_path', ''))}"
                ")"
            )
        chunks.append(
            "INSERT INTO `movies` (`id`, `title`, `genres`, `overview`, `release_date`, "
            "`vote_average`, `vote_count`, `popularity`, `director`, `cast_list`, `poster_path`, `backdrop_path`) VALUES\n"
            + ",\n".join(rows_sql)
            + ";\n"
        )

    chunks.append(
        "\n-- ----------------------------------------------------------------------------\n"
        "-- Initial Demo Watchlist (Interstellar & Inception — 2 items)\n"
        "-- ----------------------------------------------------------------------------\n"
        "INSERT INTO `watchlist` (`user_id`, `movie_id`) VALUES\n"
        "(1, 157336),\n"
        "(1, 27205);\n"
        "\nSET FOREIGN_KEY_CHECKS = 1;\n"
    )

    full_sql = "".join(chunks)
    full_sql_path = db_dir / "cinematch_ai.sql"
    full_sql_path.write_text(full_sql, encoding="utf-8")

    gz_path = db_dir / "cinematch_ai.sql.gz"
    with gzip.open(gz_path, "wb", compresslevel=9) as f:
        f.write(full_sql.encode("utf-8"))

    print(
        f"Generated:\n"
        f"  - {schema_only_path} ({schema_only_path.stat().st_size / 1024:.1f} KB)\n"
        f"  - {full_sql_path} ({full_sql_path.stat().st_size / (1024 * 1024):.2f} MB, {len(records)} movies)\n"
        f"  - {gz_path} ({gz_path.stat().st_size / 1024:.1f} KB)"
    )


if __name__ == "__main__":
    main()
