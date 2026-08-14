from app.repositories.base import BaseRepository
from app.models.customer import Customer

class CustomerRepository(BaseRepository[Customer]):
    def __init__(self):
        super().__init__(Customer)

customer_repository = CustomerRepository()
