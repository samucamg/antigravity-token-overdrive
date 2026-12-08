"""Inbound HTTP server listener stub."""

from src.server.server_config import SERVER_IDLE_TIMEOUT_S, SERVER_PORT, SERVER_HOST

class AppServer:
    def __init__(self):
        self.idle_timeout = SERVER_IDLE_TIMEOUT_S
        self.port = SERVER_PORT
        self.host = SERVER_HOST
