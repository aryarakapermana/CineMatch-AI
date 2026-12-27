"""On-demand Indonesian translation for movie overviews with persistent JSON cache."""

from __future__ import annotations

import json
import logging
import os
import threading
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

logger = logging.getLogger("cinematch.translator")

DEFAULT_CACHE_PATH = (
    Path(__file__).resolve().parents[2]
    / "machine-learning"
    / "artifacts"
    / "overview_translations_id.json"
)
TRANSLATE_ENDPOINT = (
    "https://translate.googleapis.com/translate_a/single"
    "?client=gtx&sl=en&tl=id&dt=t&q="
)

_lock = threading.Lock()
_cache: dict[str, str] | None = None
_cache_path = Path(os.getenv("CINEMATCH_TRANSLATIONS_PATH", str(DEFAULT_CACHE_PATH)))


def _load_cache() -> dict[str, str]:
    global _cache
    if _cache is not None:
        return _cache
    with _lock:
        if _cache is not None:
            return _cache
        if _cache_path.exists():
            try:
                raw = json.loads(_cache_path.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    _cache = {str(k): str(v) for k, v in raw.items()}
                    return _cache
            except (OSError, json.JSONDecodeError):
                pass
        _cache = {}
        return _cache


def _save_cache(cache: dict[str, str]) -> None:
    try:
        _cache_path.parent.mkdir(parents=True, exist_ok=True)
        _cache_path.write_text(
            json.dumps(cache, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
    except OSError as exc:
        logger.warning("Could not persist translation cache: %s", exc)


def _translate_single(text: str) -> str | None:
    cleaned = text.strip()
    if not cleaned:
        return ""
    if os.getenv("DISABLE_EXTERNAL_TRANSLATE", "").strip() == "1":
        return None
    try:
        url = TRANSLATE_ENDPOINT + urllib.parse.quote(cleaned)
        req = urllib.request.Request(url, headers={"User-Agent": "CineMatch-AI/1.0"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        segments = payload[0] if isinstance(payload, list) and payload else []
        translated = "".join(seg[0] for seg in segments if isinstance(seg, list) and seg and seg[0])
        return translated.strip() or None
    except Exception:
        return None


def localize_movies(movies: list[dict[str, Any]], lang: str) -> list[dict[str, Any]]:
    """Return copies of movie dicts with `overview` localized when `lang == 'id'`."""
    if lang != "id" or not movies:
        return movies

    cache = _load_cache()
    missing: list[tuple[str, str]] = []
    seen_keys: set[str] = set()

    for m in movies:
        mid = str(m.get("id", ""))
        overview = str(m.get("overview") or "").strip()
        if not mid or not overview:
            continue
        if mid not in cache and mid not in seen_keys:
            missing.append((mid, overview))
            seen_keys.add(mid)

    if missing:
        new_entries: dict[str, str] = {}
        with ThreadPoolExecutor(max_workers=min(6, len(missing))) as pool:
            futures = [(mid, pool.submit(_translate_single, ov)) for mid, ov in missing]
            for mid, fut in futures:
                translated = fut.result()
                if translated:
                    new_entries[mid] = translated

        if new_entries:
            with _lock:
                cache.update(new_entries)
                _save_cache(cache)

    localized: list[dict[str, Any]] = []
    for m in movies:
        mid = str(m.get("id", ""))
        translated = cache.get(mid)
        if translated:
            copy_m = dict(m)
            copy_m["overview"] = translated
            localized.append(copy_m)
        else:
            localized.append(m)
    return localized
