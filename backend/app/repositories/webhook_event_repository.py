from app.repositories.base import BaseRepository
from app.models.webhook_event import WebhookEvent

class WebhookEventRepository(BaseRepository[WebhookEvent]):
    def __init__(self):
        super().__init__(WebhookEvent)

webhook_event_repository = WebhookEventRepository()
