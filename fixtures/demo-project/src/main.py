"""Application entry point."""

from src.http.client import HttpClient
from src.server.server import AppServer

def main():
    server = AppServer()
    client = HttpClient()
    return server, client

if __name__ == "__main__":
    main()
