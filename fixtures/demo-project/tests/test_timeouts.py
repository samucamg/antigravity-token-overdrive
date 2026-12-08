"""Tests demonstrating client vs server timeout differentiation."""

import os
import sys
import unittest

# Ensure demo-project root is on sys.path
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from src.http.client_config import REQUEST_TIMEOUT_S
from src.http.client import HttpClient
from src.server.server_config import SERVER_IDLE_TIMEOUT_S
from src.server.server import AppServer

class TestTimeouts(unittest.TestCase):
    def test_client_timeout_value(self):
        """Verifies outgoing HTTP client timeout is exactly 30s."""
        self.assertEqual(REQUEST_TIMEOUT_S, 30)
        client = HttpClient()
        self.assertEqual(client.timeout, 30)

    def test_server_idle_timeout_differs_from_client(self):
        """Differentiates client timeout (30s) from server idle timeout (120s).
        This test proves that an LLM looking for 'timeout' must distinguish
        client request timeout from inbound server idle timeout.
        """
        self.assertEqual(SERVER_IDLE_TIMEOUT_S, 120)
        server = AppServer()
        self.assertEqual(server.idle_timeout, 120)
        self.assertNotEqual(REQUEST_TIMEOUT_S, SERVER_IDLE_TIMEOUT_S)

if __name__ == "__main__":
    unittest.main()
