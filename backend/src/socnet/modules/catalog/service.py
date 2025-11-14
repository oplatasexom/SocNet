from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from socnet.modules.catalog.models import Category, Product, ProductStatus
from socnet.modules.catalog.rules import effective_rules
from socnet.modules.catalog.schemas import CategoryOut, CategoryRulesOut


def _rules_out(category: Category, parent: Category | None) -> CategoryRulesOut:
    rules = effective_rules(category, parent)
    return CategoryRulesOut(
        min_warranty_hours=rules.min_warranty_hours,
        max_delivery_hours=rules.max_delivery_hours,
        min_quantity=rules.min_quantity,
        commission_percent=float(rules.commission_percent),
    )


async def list_category_tree(session: AsyncSession) -> list[CategoryOut]:
    categories = (
        await session.scalars(
            select(Category).where(Category.is_active).order_by(Category.position, Category.id)
        )
    ).all()

    # Only what a buyer can actually purchase counts
    counts: dict[int, int] = {
        category_id: count
        for category_id, count in await session.execute(
            select(Product.category_id, func.count())
            .where(Product.status == ProductStatus.IN_STOCK, Product.quantity > 0)
            .group_by(Product.category_id)
        )
    }

    sections: dict[int, list[Category]] = {}
    for category in categories:
        if category.parent_id is not None:
            sections.setdefault(category.parent_id, []).append(category)

    return [
        CategoryOut(
            id=str(platform.id),
            slug=platform.slug,
            title=platform.title,
            icon_url=platform.icon_url,
            product_count=sum(counts.get(s.id, 0) for s in sections.get(platform.id, [])),
            rules=_rules_out(platform, None),
            children=[
                CategoryOut(
                    id=str(section.id),
                    slug=section.slug,
                    title=section.title,
                    icon_url=section.icon_url,
                    product_count=counts.get(section.id, 0),
                    rules=_rules_out(section, platform),
                )
                for section in sections.get(platform.id, [])
            ],
        )
        for platform in categories
        if platform.parent_id is None
    ]
