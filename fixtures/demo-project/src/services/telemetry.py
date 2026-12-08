"""Telemetry service dispatcher."""

class TelemetryService:
    def __init__(self, enabled: bool = True):
        self.enabled = enabled

    def track_event(self, name: str, payload: dict) -> bool:
        return self.enabled
