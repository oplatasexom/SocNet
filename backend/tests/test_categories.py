from decimal import Decimal

from httpx import AsyncClient
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from socnet.modules.catalog.models import Category, Product, ProductStatus
from socnet.seeds.demo import CATEGORIES, seed_demo
from tests.contract import assert_matches_contract


async def test_empty_catalog(client: AsyncClient) -> None:
    response = await client.get("/categories")
    assert response.status_code == 200
    assert response.json() == []


async def test_category_tree_matches_contract(client: AsyncClient, session: AsyncSession) -> None:
    await seed_demo(session)

    response = await client.get("/categories")

    assert response.status_code == 200
    assert_matches_contract(response, "GET", "/categories")
    tree = response.json()
    assert [c["slug"] for c in tree] == [c.slug for c in CATEGORIES]

    telegram = next(c for c in tree if c["slug"] == "telegram")
    assert [s["slug"] for s in telegram["children"]] == [
        "telegram-accounts",
        "telegram-channels",
        "telegram-chats",
    ]
    assert "children" not in telegram["children"][0]  # sections are leaves


async def test_product_count_only_includes_purchasable_listings(
    client: AsyncClient, session: AsyncSession
) -> None:
    await seed_demo(session)

    telegram = next(c for c in (await client.get("/categories")).json() if c["slug"] == "telegram")
    counts = {s["slug"]: s["productCount"] for s in telegram["children"]}
    assert counts == {"telegram-accounts": 2, "telegram-channels": 0, "telegram-chats": 0}
    assert telegram["productCount"] == 2


async def test_in_stock_listing_with_zero_quantity_is_not_counted(
    client: AsyncClient, session: AsyncSession
) -> None:
    await seed_demo(session)
    steam = await session.scalar(select(Category).where(Category.slug == "steam-accounts"))
    assert steam is not None
    await session.execute(
        update(Product)
        .where(Product.category_id == steam.id, Product.status == ProductStatus.IN_STOCK)
        .values(quantity=0)
    )

    tree = (await client.get("/categories")).json()

    assert next(c for c in tree if c["slug"] == "steam")["productCount"] == 0


async def test_section_inherits_rules_from_its_platform(
    client: AsyncClient, session: AsyncSession
) -> None:
    await seed_demo(session)

    tree = (await client.get("/categories")).json()

    vk = next(c for c in tree if c["slug"] == "vkontakte")
    assert vk["rules"]["minWarrantyHours"] == 24
    assert all(s["rules"]["minWarrantyHours"] == 24 for s in vk["children"])
    assert vk["children"][0]["rules"]["commissionPercent"] == 24
    avito = next(c for c in tree if c["slug"] == "avito")
    assert avito["rules"]["minWarrantyHours"] == 12


async def test_inactive_category_is_hidden(client: AsyncClient, session: AsyncSession) -> None:
    await seed_demo(session)
    await session.execute(update(Category).where(Category.slug == "vpn").values(is_active=False))

    tree = (await client.get("/categories")).json()

    assert "vpn" not in [c["slug"] for c in tree]


async def test_seeded_prices_follow_the_commission_formula(session: AsyncSession) -> None:
    await seed_demo(session)

    product = await session.scalar(select(Product).where(Product.title == "Facebook Autoreg"))

    assert product is not None
    # $2.30 shop price at 24% commission -> the seller nets $1.75
    assert product.price == Decimal("2.30")
    assert product.commission_percent == Decimal("24.00")
    assert product.seller_price == Decimal("1.75")
