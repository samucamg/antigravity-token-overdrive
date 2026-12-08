"""HTTP transport and client execution module."""

from src.http.client_config import REQUEST_TIMEOUT_S, MAX_RETRIES

class HttpClient:
    def __init__(self, timeout: int = REQUEST_TIMEOUT_S, retries: int = MAX_RETRIES):
        self.timeout = timeout
        self.retries = retries

    def get(self, url: str) -> dict:
        return {"status": 200, "url": url, "timeout_used": self.timeout}
