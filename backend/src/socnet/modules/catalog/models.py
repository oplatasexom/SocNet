from decimal import Decimal
from enum import StrEnum
from uuid import UUID

from sqlalchemy import BigInteger, CheckConstraint, ForeignKey, Identity, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from socnet.db.base import Base, Money, Percent, Timestamp, TimestampMixin, str_enum


class ProductStatus(StrEnum):
    IN_STOCK = "in_stock"
    OUT_OF_STOCK = "out_of_stock"
    ON_MODERATION = "on_moderation"
    BLOCKED = "blocked"
    HIDDEN = "hidden"


class DeliveryMode(StrEnum):
    AUTO = "auto"
    MANUAL = "manual"


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    parent_id: Mapped[int | None] = mapped_column(
        ForeignKey("categories.id", ondelete="RESTRICT"), index=True
    )
    slug: Mapped[str] = mapped_column(String(64), unique=True)
    title: Mapped[str] = mapped_column(String(64))
    icon_url: Mapped[str | None] = mapped_column(String(500))
    position: Mapped[int] = mapped_column(default=0)
    is_active: Mapped[bool] = mapped_column(default=True)

    min_warranty_hours: Mapped[int | None]
    max_delivery_hours: Mapped[int | None]
    min_quantity: Mapped[int | None]
    commission_percent: Mapped[Percent | None]

    parent: Mapped[Category | None] = relationship(back_populates="children", remote_side=[id])
    children: Mapped[list[Category]] = relationship(
        back_populates="parent", order_by="Category.position"
    )


class Product(TimestampMixin, Base):
    __tablename__ = "products"
    __table_args__ = (
        CheckConstraint("seller_price >= 0 AND price >= seller_price", name="price_sane"),
        CheckConstraint("quantity >= 0", name="quantity_non_negative"),
        CheckConstraint("min_order >= 1", name="min_order_positive"),
        Index("ix_products_storefront", "category_id", "status", "price"),
    )

    id: Mapped[int] = mapped_column(BigInteger, Identity(), primary_key=True)
    seller_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), index=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("categories.id", ondelete="RESTRICT"))

    title: Mapped[str] = mapped_column(String(120))
    description: Mapped[str] = mapped_column(Text, default="")
    format: Mapped[str | None] = mapped_column(String(200))
    seller_price: Mapped[Money]
    price: Mapped[Money]
    commission_percent: Mapped[Percent]
    quantity: Mapped[int] = mapped_column(default=0)
    sold_count: Mapped[int] = mapped_column(default=0)
    min_order: Mapped[int] = mapped_column(default=1)
    defect_rate: Mapped[Percent] = mapped_column(default=Decimal("0"))

    delivery_mode: Mapped[DeliveryMode] = mapped_column(
        str_enum(DeliveryMode, name="delivery_mode")
    )
    warranty_hours: Mapped[int]
    delivery_time_hours: Mapped[int | None]

    status: Mapped[ProductStatus] = mapped_column(
        str_enum(ProductStatus, name="status"), default=ProductStatus.ON_MODERATION
    )
    moderation_submitted_at: Mapped[Timestamp | None]

    category: Mapped[Category] = relationship()
