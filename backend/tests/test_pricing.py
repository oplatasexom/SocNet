from decimal import Decimal

import pytest

from socnet.modules.catalog.rules import to_seller_price, to_shop_price


@pytest.mark.parametrize(
    ("seller_price", "commission", "shop_price"),
    [
        ("10.00", "24", "13.16"),
        ("1.75", "24", "2.30"),
        ("100.00", "0", "100.00"),
        ("7.60", "24", "10.00"),
    ],
)
def test_shop_price(seller_price: str, commission: str, shop_price: str) -> None:
    assert to_shop_price(Decimal(seller_price), Decimal(commission)) == Decimal(shop_price)


def test_seller_price_is_what_remains_after_commission() -> None:
    assert to_seller_price(Decimal("13.16"), Decimal("24")) == Decimal("10.00")


def test_commission_of_100_percent_is_rejected() -> None:
    with pytest.raises(ValueError, match="below 100%"):
        to_shop_price(Decimal("10"), Decimal("100"))
