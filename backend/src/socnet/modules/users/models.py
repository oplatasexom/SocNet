from decimal import Decimal
from enum import StrEnum
from uuid import UUID, uuid7

from sqlalchemy import ForeignKey, Index, Numeric, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from socnet.db.base import Base, Timestamp, TimestampMixin, str_enum


class Role(StrEnum):
    BUYER = "buyer"
    SELLER = "seller"
    MODERATOR = "moderator"
    ADMIN = "admin"


class SellerPrivilege(StrEnum):
    NONE = "none"
    VIP = "vip"
    PREMIUM = "premium"
    GOD = "god"


class User(TimestampMixin, Base):
    __tablename__ = "users"
    __table_args__ = (
        Index("uq_users_nickname_lower", text("lower(nickname)"), unique=True),
        Index("uq_users_email_lower", text("lower(email)"), unique=True),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid7)
    nickname: Mapped[str] = mapped_column(String(32))
    email: Mapped[str] = mapped_column(String(254))
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[Role] = mapped_column(str_enum(Role, name="role"))
    avatar_url: Mapped[str | None] = mapped_column(String(500))
    # Denormalized average of received reviews; NULL until the first review.
    rating: Mapped[Decimal | None] = mapped_column(Numeric(3, 2))
    last_seen_at: Mapped[Timestamp | None]

    seller_profile: Mapped[SellerProfile | None] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )


class SellerProfile(Base):
    """Seller-only data, 1:1 with a `User` whose role is `seller`.

    The seller's public id is the user's id: one identity backs the public
    profile, the catalog listings and the cabinet.
    """

    __tablename__ = "seller_profiles"

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    working_hours: Mapped[str | None] = mapped_column(String(64))
    privilege: Mapped[SellerPrivilege] = mapped_column(
        str_enum(SellerPrivilege, name="privilege"), default=SellerPrivilege.NONE
    )
    payout_hold_days: Mapped[int] = mapped_column(default=0)
    sales_count: Mapped[int] = mapped_column(default=0)
    review_count: Mapped[int] = mapped_column(default=0)
    avg_delivery_hours: Mapped[int | None]

    user: Mapped[User] = relationship(back_populates="seller_profile")
