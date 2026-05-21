from cachetools import TTLCache
from app.core.config import settings
import hashlib
import json

# In-memory TTL cache
_cache: TTLCache = TTLCache(maxsize=256, ttl=settings.CACHE_TTL)


def _make_key(prefix: str, data: dict) -> str:
    """Create a deterministic cache key from a prefix and dict."""
    serialized = json.dumps(data, sort_keys=True)
    digest = hashlib.md5(serialized.encode()).hexdigest()
    return f"{prefix}:{digest}"


def get_cached(prefix: str, params: dict):
    """Return cached value or None."""
    key = _make_key(prefix, params)
    return _cache.get(key)


def set_cached(prefix: str, params: dict, value) -> None:
    """Store a value in the cache."""
    key = _make_key(prefix, params)
    _cache[key] = value


def clear_cache() -> None:
    """Clear the entire cache."""
    _cache.clear()