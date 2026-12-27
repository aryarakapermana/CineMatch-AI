"""MySQL database layer (pymysql) with optional local SQLite fallback for CineMatch AI."""

from __future__ import annotations

import json
import logging
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator

import pymysql
from pymysql.cursors import DictCursor

logger = logging.getLogger("cinematch.database")

DEFAULT_SQLITE_PATH = Path(__file__).resolve().parents[1] / "cinematch_dev_fallback.db"


class DuplicateEmailError(Exception):
    """Raised when attempting to register an email that already exists."""


class DatabaseManager:
    """Handles users, watchlist, movies sync, and recommendation history persistence.

    Targets MySQL (`cinematch_ai` imported via phpMyAdmin) as the primary database.
    When `DB_MODE=auto` and MySQL is not yet running locally, falls back cleanly to a
    local SQLite database so development and automated tests continue seamlessly.
    """

    def __init__(self) -> None:
        self.host = os.getenv("MYSQL_HOST", "127.0.0.1")
        self.port = int(os.getenv("MYSQL_PORT", "3306"))
        self.user = os.getenv("MYSQL_USER", "root")
        self.password = os.getenv("MYSQL_PASSWORD", "")
        self.database = os.getenv("MYSQL_DATABASE", "cinematch_ai")
        self.mode = os.getenv("DB_MODE", "auto").strip().lower()
        self.sqlite_path = os.getenv("SQLITE_FALLBACK_PATH", str(DEFAULT_SQLITE_PATH))

        self.backend: str = "uninitialized"
        self.connected: bool = False
        self.last_error: str | None = None

    def connect(self) -> None:
        """Establish connection to MySQL (primary) or fallback SQLite when DB_MODE=auto."""
        if self.mode == "sqlite":
            self._init_sqlite()
            return

        try:
            with self._mysql_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT 1")
            self.backend = "mysql"
            self.connected = True
            self.last_error = None
            self._ensure_mysql_tables()
            logger.info(
                "Connected to MySQL database '%s' at %s:%s",
                self.database,
                self.host,
                self.port,
            )
        except Exception as exc:
            self.last_error = str(exc)
            if self.mode == "mysql":
                self.backend = "mysql"
                self.connected = False
                raise RuntimeError(
                    f"Could not connect to MySQL ({self.host}:{self.port}/{self.database}): {exc}"
                ) from exc

            logger.warning(
                "MySQL unavailable (%s). Using local SQLite fallback at %s. "
                "Start MySQL & import database/cinematch_ai.sql via phpMyAdmin to switch to MySQL.",
                exc,
                self.sqlite_path,
            )
            self._init_sqlite()

    @contextmanager
    def _mysql_conn(self) -> Iterator[pymysql.connections.Connection]:
        conn = pymysql.connect(
            host=self.host,
            port=self.port,
            user=self.user,
            password=self.password,
            database=self.database,
            charset="utf8mb4",
            cursorclass=DictCursor,
            autocommit=False,
            connect_timeout=3,
        )
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    @contextmanager
    def _sqlite_conn(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(self.sqlite_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def _ensure_mysql_tables(self) -> None:
        """Ensure required tables exist if user created an empty `cinematch_ai` DB."""
        statements = [
            """
            CREATE TABLE IF NOT EXISTS users (
                id INT UNSIGNED NOT NULL AUTO_INCREMENT,
                full_name VARCHAR(120) NOT NULL,
                email VARCHAR(191) NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                preferred_language ENUM('en', 'id') NOT NULL DEFAULT 'en',
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
                UNIQUE KEY uq_users_email (email)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """,
            """
            CREATE TABLE IF NOT EXISTS movies (
                id INT UNSIGNED NOT NULL,
                title VARCHAR(255) NOT NULL,
                genres TEXT NOT NULL,
                overview TEXT NULL,
                release_date VARCHAR(20) NOT NULL DEFAULT '',
                vote_average DECIMAL(4,2) NOT NULL DEFAULT 0.00,
                vote_count INT UNSIGNED NOT NULL DEFAULT 0,
                popularity DECIMAL(10,4) NOT NULL DEFAULT 0.0000,
                director VARCHAR(191) NOT NULL DEFAULT '',
                cast_list TEXT NOT NULL,
                poster_path VARCHAR(255) NOT NULL DEFAULT '',
                backdrop_path VARCHAR(255) NOT NULL DEFAULT '',
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
                KEY idx_movies_title (title(191)),
                KEY idx_movies_popularity (popularity),
                KEY idx_movies_vote_average (vote_average)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """,
            """
            CREATE TABLE IF NOT EXISTS watchlist (
                id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
                user_id INT UNSIGNED NOT NULL,
                movie_id INT UNSIGNED NOT NULL,
                added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
                UNIQUE KEY uq_watchlist_user_movie (user_id, movie_id),
                KEY idx_watchlist_user_added (user_id, added_at),
                CONSTRAINT fk_watchlist_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
                CONSTRAINT fk_watchlist_movie FOREIGN KEY (movie_id) REFERENCES movies (id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """,
            """
            CREATE TABLE IF NOT EXISTS recommendation_history (
                id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
                user_id INT UNSIGNED NULL,
                source_movie_id INT UNSIGNED NOT NULL,
                top_n TINYINT UNSIGNED NOT NULL DEFAULT 10,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
                KEY idx_rec_history_user_created (user_id, created_at),
                CONSTRAINT fk_rec_history_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
                CONSTRAINT fk_rec_history_movie FOREIGN KEY (source_movie_id) REFERENCES movies (id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """,
        ]
        with self._mysql_conn() as conn:
            with conn.cursor() as cur:
                for sql in statements:
                    cur.execute(sql)

    def _init_sqlite(self) -> None:
        self.backend = "sqlite_fallback"
        self.connected = True
        with self._sqlite_conn() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    full_name TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    preferred_language TEXT NOT NULL DEFAULT 'en',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS watchlist (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    movie_id INTEGER NOT NULL,
                    added_at TEXT NOT NULL,
                    UNIQUE (user_id, movie_id),
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                );
                CREATE TABLE IF NOT EXISTS recommendation_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NULL,
                    source_movie_id INTEGER NOT NULL,
                    top_n INTEGER NOT NULL DEFAULT 10,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
                );
                """
            )

    @staticmethod
    def _serialize_user(row: dict[str, Any] | sqlite3.Row) -> dict[str, Any]:
        data = dict(row)
        created = data.get("created_at")
        if hasattr(created, "isoformat"):
            created_str = created.isoformat()
        else:
            created_str = str(created or "")
        return {
            "id": int(data["id"]),
            "full_name": str(data["full_name"]),
            "email": str(data["email"]),
            "preferred_language": str(data.get("preferred_language") or "en"),
            "created_at": created_str,
        }

    def create_user(
        self,
        full_name: str,
        email: str,
        password_hash: str,
        preferred_language: str = "en",
    ) -> dict[str, Any]:
        normalized_email = email.strip().lower()
        lang = "id" if preferred_language == "id" else "en"

        if self.backend == "mysql":
            try:
                with self._mysql_conn() as conn:
                    with conn.cursor() as cur:
                        cur.execute(
                            """
                            INSERT INTO users (full_name, email, password_hash, preferred_language)
                            VALUES (%s, %s, %s, %s)
                            """,
                            (full_name.strip(), normalized_email, password_hash, lang),
                        )
                        user_id = cur.lastrowid
                        cur.execute(
                            "SELECT id, full_name, email, preferred_language, created_at FROM users WHERE id = %s",
                            (user_id,),
                        )
                        return self._serialize_user(cur.fetchone())
            except pymysql.IntegrityError as exc:
                raise DuplicateEmailError("An account with this email already exists.") from exc

        now_iso = datetime.now(timezone.utc).isoformat()
        try:
            with self._sqlite_conn() as conn:
                cur = conn.execute(
                    """
                    INSERT INTO users (full_name, email, password_hash, preferred_language, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (full_name.strip(), normalized_email, password_hash, lang, now_iso, now_iso),
                )
                row = conn.execute(
                    "SELECT id, full_name, email, preferred_language, created_at FROM users WHERE id = ?",
                    (cur.lastrowid,),
                ).fetchone()
                return self._serialize_user(row)
        except sqlite3.IntegrityError as exc:
            raise DuplicateEmailError("An account with this email already exists.") from exc

    def get_user_with_password_by_email(self, email: str) -> dict[str, Any] | None:
        normalized_email = email.strip().lower()
        if self.backend == "mysql":
            with self._mysql_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        SELECT id, full_name, email, password_hash, preferred_language, created_at
                        FROM users WHERE email = %s
                        """,
                        (normalized_email,),
                    )
                    row = cur.fetchone()
                    if not row:
                        return None
                    user = self._serialize_user(row)
                    user["password_hash"] = row["password_hash"]
                    return user

        with self._sqlite_conn() as conn:
            row = conn.execute(
                """
                SELECT id, full_name, email, password_hash, preferred_language, created_at
                FROM users WHERE email = ?
                """,
                (normalized_email,),
            ).fetchone()
            if not row:
                return None
            user = self._serialize_user(row)
            user["password_hash"] = row["password_hash"]
            return user

    def get_user_by_id(self, user_id: int) -> dict[str, Any] | None:
        if self.backend == "mysql":
            with self._mysql_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        SELECT id, full_name, email, preferred_language, created_at
                        FROM users WHERE id = %s
                        """,
                        (user_id,),
                    )
                    row = cur.fetchone()
                    return self._serialize_user(row) if row else None

        with self._sqlite_conn() as conn:
            row = conn.execute(
                """
                SELECT id, full_name, email, preferred_language, created_at
                FROM users WHERE id = ?
                """,
                (user_id,),
            ).fetchone()
            return self._serialize_user(row) if row else None

    def update_user_language(self, user_id: int, preferred_language: str) -> dict[str, Any] | None:
        lang = "id" if preferred_language == "id" else "en"
        if self.backend == "mysql":
            with self._mysql_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        "UPDATE users SET preferred_language = %s WHERE id = %s",
                        (lang, user_id),
                    )
            return self.get_user_by_id(user_id)

        now_iso = datetime.now(timezone.utc).isoformat()
        with self._sqlite_conn() as conn:
            conn.execute(
                "UPDATE users SET preferred_language = ?, updated_at = ? WHERE id = ?",
                (lang, now_iso, user_id),
            )
        return self.get_user_by_id(user_id)

    def ensure_movie_row_in_mysql(self, movie: dict[str, Any]) -> None:
        """Ensure the movie exists in MySQL `movies` table before inserting FK rows."""
        if self.backend != "mysql":
            return
        with self._mysql_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT IGNORE INTO movies
                        (id, title, genres, overview, release_date, vote_average, vote_count, popularity, director, cast_list, poster_path, backdrop_path)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        movie["id"],
                        movie["title"],
                        json.dumps(movie["genres"], ensure_ascii=False),
                        movie["overview"],
                        movie["release_date"],
                        movie["vote_average"],
                        movie["vote_count"],
                        movie["popularity"],
                        movie["director"],
                        json.dumps(movie["cast"], ensure_ascii=False),
                        movie.get("poster_path", ""),
                        movie.get("backdrop_path", ""),
                    ),
                )

    def get_watchlist_entries(self, user_id: int) -> list[dict[str, Any]]:
        if self.backend == "mysql":
            with self._mysql_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        SELECT movie_id, added_at
                        FROM watchlist
                        WHERE user_id = %s
                        ORDER BY added_at DESC, id DESC
                        """,
                        (user_id,),
                    )
                    rows = cur.fetchall()
                    return [
                        {
                            "movie_id": int(r["movie_id"]),
                            "added_at": r["added_at"].isoformat()
                            if hasattr(r["added_at"], "isoformat")
                            else str(r["added_at"]),
                        }
                        for r in rows
                    ]

        with self._sqlite_conn() as conn:
            rows = conn.execute(
                """
                SELECT movie_id, added_at
                FROM watchlist
                WHERE user_id = ?
                ORDER BY added_at DESC, id DESC
                """,
                (user_id,),
            ).fetchall()
            return [
                {"movie_id": int(r["movie_id"]), "added_at": str(r["added_at"])}
                for r in rows
            ]

    def count_watchlist(self, user_id: int) -> int:
        if self.backend == "mysql":
            with self._mysql_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        "SELECT COUNT(*) AS cnt FROM watchlist WHERE user_id = %s",
                        (user_id,),
                    )
                    row = cur.fetchone()
                    return int(row["cnt"]) if row else 0

        with self._sqlite_conn() as conn:
            row = conn.execute(
                "SELECT COUNT(*) AS cnt FROM watchlist WHERE user_id = ?",
                (user_id,),
            ).fetchone()
            return int(row["cnt"]) if row else 0

    def add_to_watchlist(self, user_id: int, movie: dict[str, Any]) -> None:
        movie_id = int(movie["id"])
        if self.backend == "mysql":
            self.ensure_movie_row_in_mysql(movie)
            with self._mysql_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT IGNORE INTO watchlist (user_id, movie_id)
                        VALUES (%s, %s)
                        """,
                        (user_id, movie_id),
                    )
            return

        now_iso = datetime.now(timezone.utc).isoformat()
        with self._sqlite_conn() as conn:
            conn.execute(
                """
                INSERT OR IGNORE INTO watchlist (user_id, movie_id, added_at)
                VALUES (?, ?, ?)
                """,
                (user_id, movie_id, now_iso),
            )

    def remove_from_watchlist(self, user_id: int, movie_id: int) -> bool:
        if self.backend == "mysql":
            with self._mysql_conn() as conn:
                with conn.cursor() as cur:
                    deleted = cur.execute(
                        "DELETE FROM watchlist WHERE user_id = %s AND movie_id = %s",
                        (user_id, movie_id),
                    )
                    return deleted > 0

        with self._sqlite_conn() as conn:
            cur = conn.execute(
                "DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?",
                (user_id, movie_id),
            )
            return cur.rowcount > 0

    def log_recommendation(
        self,
        source_movie: dict[str, Any],
        top_n: int,
        user_id: int | None = None,
    ) -> None:
        movie_id = int(source_movie["id"])
        try:
            if self.backend == "mysql":
                self.ensure_movie_row_in_mysql(source_movie)
                with self._mysql_conn() as conn:
                    with conn.cursor() as cur:
                        cur.execute(
                            """
                            INSERT INTO recommendation_history (user_id, source_movie_id, top_n)
                            VALUES (%s, %s, %s)
                            """,
                            (user_id, movie_id, top_n),
                        )
                return

            now_iso = datetime.now(timezone.utc).isoformat()
            with self._sqlite_conn() as conn:
                conn.execute(
                    """
                    INSERT INTO recommendation_history (user_id, source_movie_id, top_n, created_at)
                    VALUES (?, ?, ?, ?)
                    """,
                    (user_id, movie_id, top_n, now_iso),
                )
        except Exception as exc:
            logger.warning("Skipping recommendation history write: %s", exc)
