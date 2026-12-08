"""Demo HTTP client configuration."""

# HTTP client request timeout in seconds used for outgoing partner API calls
REQUEST_TIMEOUT_S = 30
MAX_RETRIES = 3
DEFAULT_HEADERS = {
    "User-Agent": "demo-client/1.0",
    "Accept": "application/json",
}
