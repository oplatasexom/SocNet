from socnet.core.schemas import ApiModel


class CategoryRulesOut(ApiModel):
    min_warranty_hours: int
    max_delivery_hours: int
    min_quantity: int
    commission_percent: float


class CategoryOut(ApiModel):
    id: str
    slug: str
    title: str
    icon_url: str | None = None
    product_count: int = 0
    children: list[CategoryOut] | None = None
    rules: CategoryRulesOut
