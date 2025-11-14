from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal

from socnet.modules.catalog.models import Category

CENT = Decimal("0.01")


@dataclass(frozen=True, slots=True)
class ListingRules:
    min_warranty_hours: int
    max_delivery_hours: int
    min_quantity: int
    commission_percent: Decimal


DEFAULT_RULES = ListingRules(
    min_warranty_hours=12,
    max_delivery_hours=12,
    min_quantity=1,
    commission_percent=Decimal("24"),
)


def effective_rules(category: Category, parent: Category | None = None) -> ListingRules:
    """Section value, else its platform's, else the shop default."""

    def pick[T](name: str, default: T) -> T:
        for source in (category, parent):
            value: T | None = getattr(source, name, None) if source is not None else None
            if value is not None:
                return value
        return default

    return ListingRules(
        min_warranty_hours=pick("min_warranty_hours", DEFAULT_RULES.min_warranty_hours),
        max_delivery_hours=pick("max_delivery_hours", DEFAULT_RULES.max_delivery_hours),
        min_quantity=pick("min_quantity", DEFAULT_RULES.min_quantity),
        commission_percent=pick("commission_percent", DEFAULT_RULES.commission_percent),
    )


def to_shop_price(seller_price: Decimal, commission_percent: Decimal) -> Decimal:
    """What the buyer pays so the seller nets `seller_price`.

    At 24%: seller wants $10.00 -> buyer pays $13.16 -> the shop keeps $3.16.
    """
    rate = 1 - commission_percent / 100
    if rate <= 0:
        raise ValueError("commission must be below 100%")
    return (seller_price / rate).quantize(CENT, rounding=ROUND_HALF_UP)


def to_seller_price(shop_price: Decimal, commission_percent: Decimal) -> Decimal:
    """What the seller nets when the buyer pays `shop_price`."""
    return (shop_price * (1 - commission_percent / 100)).quantize(CENT, rounding=ROUND_HALF_UP)
