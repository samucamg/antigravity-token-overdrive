"""External API billing service consumer."""

from src.http.client import HttpClient

class BillingService:
    def __init__(self):
        self.client = HttpClient()

    def fetch_invoice(self, invoice_id: str) -> dict:
        return self.client.get(f"/invoices/{invoice_id}")
