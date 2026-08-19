"""add_tran_id_to_payments

Revision ID: b3f91a82c4d1
Revises: 42d604410f56
Create Date: 2026-08-17 15:22:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'b3f91a82c4d1'
down_revision = '42d604410f56'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('payments', sa.Column('tran_id', sa.String(length=50), nullable=True))
    op.create_index(op.f('ix_payments_tran_id'), 'payments', ['tran_id'], unique=True)


def downgrade():
    op.drop_index(op.f('ix_payments_tran_id'), table_name='payments')
    op.drop_column('payments', 'tran_id')
