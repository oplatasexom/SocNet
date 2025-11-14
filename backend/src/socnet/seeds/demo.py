from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from socnet.modules.catalog.models import Category, DeliveryMode, Product, ProductStatus
from socnet.modules.catalog.rules import effective_rules, to_seller_price
from socnet.modules.users.models import Role, SellerPrivilege, SellerProfile, User
from socnet.security.passwords import hash_password

DEMO_PASSWORD = "test1234"

_LOGO_SLUGS = {
    "avito", "discord", "facebook", "google", "instagram",
    "linkedin", "microsoft", "reddit", "steam",
}  # fmt: skip
_TILE_ALIAS = {"vkontakte": "vk"}


def icon_for(slug: str) -> str:
    if slug in _LOGO_SLUGS:
        return f"/img/logos/{slug}.svg"
    return f"/img/catigories/{_TILE_ALIAS.get(slug, slug)}.svg"


@dataclass(frozen=True, slots=True)
class CategorySeed:
    slug: str
    title: str
    sections: tuple[tuple[str, str], ...]
    min_warranty_hours: int | None = None


CATEGORIES: tuple[CategorySeed, ...] = (
    CategorySeed("avito", "Avito", (("accounts", "Аккаунты"),)),
    CategorySeed("discord", "Discord", (("accounts", "Аккаунты"), ("servers", "Серверы"))),
    CategorySeed(
        "facebook",
        "Facebook",
        (("accounts", "Аккаунты"), ("pages", "Страницы"), ("groups", "Группы")),
    ),
    CategorySeed("google", "Google", (("accounts", "Аккаунты"), ("mails", "Почты"))),
    CategorySeed("instagram", "Instagram", (("accounts", "Аккаунты"), ("channels", "Каналы"))),
    CategorySeed("linkedin", "Linkedin", (("accounts", "Аккаунты"),)),
    CategorySeed("microsoft", "Microsoft", (("accounts", "Аккаунты"), ("mails", "Почты"))),
    CategorySeed("reddit", "Reddit", (("accounts", "Аккаунты"),)),
    CategorySeed("steam", "Steam", (("accounts", "Аккаунты"),)),
    CategorySeed(
        "telegram",
        "Telegram",
        (("accounts", "Аккаунты"), ("channels", "Каналы"), ("chats", "Чаты")),
    ),
    CategorySeed("tiktok", "TikTok", (("accounts", "Аккаунты"), ("channels", "Каналы"))),
    CategorySeed("twitter", "X", (("accounts", "Аккаунты"), ("channels", "Каналы"))),
    CategorySeed("whatsapp", "Whatsapp", (("accounts", "Аккаунты"),)),
    CategorySeed(
        "vkontakte",
        "VK",
        (("accounts", "Аккаунты"), ("communities", "Сообщества")),
        min_warranty_hours=24,
    ),
    CategorySeed("vpn", "VPN", (("keys", "Ключи"), ("subscriptions", "Подписки"))),
)


@dataclass(frozen=True, slots=True)
class UserSeed:
    key: str
    nickname: str
    email: str
    role: Role
    avatar_url: str
    rating: str
    registered_days_ago: int
    # Seller-only
    working_hours: str | None = None
    sales_count: int = 0
    review_count: int = 0
    avg_delivery_hours: int | None = None


USERS: tuple[UserSeed, ...] = (
    UserSeed("buyer", "Покупатель", "buyer@socnet.dev", Role.BUYER, "/img/avatars/default.svg", "5", 120),
    UserSeed(
        "nick", "Никнейм", "seller@socnet.dev", Role.SELLER, "/img/avatars/seller1.svg", "5", 300,
        working_hours="10:00-22:00 (GMT +3)", sales_count=1240, review_count=320, avg_delivery_hours=12,
    ),
    UserSeed(
        "delai", "DELAI SOLANA", "seller2@socnet.dev", Role.SELLER, "/img/avatars/seller2.svg", "4.9", 210,
        working_hours="09:00-21:00 (GMT +3)", sales_count=860, review_count=210, avg_delivery_hours=2,
    ),
    UserSeed("admin", "Администратор", "admin@socnet.dev", Role.ADMIN, "/img/avatars/default.svg", "5", 400),
)  # fmt: skip


@dataclass(frozen=True, slots=True)
class ListingSeed:
    seller: str
    title: str
    section: str
    price: str  # shop price, what the buyer pays
    stock: int
    sold: int
    status: ProductStatus
    mode: DeliveryMode
    warranty_hours: int = 24
    delivery_hours: int | None = None
    format: str = "Login:Pass:Email:EmailPass:Auth_token"
    min_order: int = 12
    defect_rate: str = "1"


_DESCRIPTION = (
    "Excellent quality. Login:Pass:Email:EmailPass:Auth_token "
    "Confirmation by email + mail included | Format:"
)

_IN, _OUT, _MOD, _BLOCKED = (
    ProductStatus.IN_STOCK,
    ProductStatus.OUT_OF_STOCK,
    ProductStatus.ON_MODERATION,
    ProductStatus.BLOCKED,
)
_AUTO, _MANUAL = DeliveryMode.AUTO, DeliveryMode.MANUAL

LISTINGS: tuple[ListingSeed, ...] = (
    # Facebook
    ListingSeed("nick", "Facebook Autoreg", "facebook-accounts", "2.3", 54135, 1313341, _IN, _MANUAL, delivery_hours=3),
    ListingSeed("nick", "Facebook Autoreg (aged)", "facebook-accounts", "3.1", 140, 33, _IN, _AUTO, warranty_hours=48, min_order=10, defect_rate="2"),
    # Telegram
    ListingSeed("nick", "Telegram offers", "telegram-accounts", "2.3", 512, 190, _IN, _AUTO, min_order=5, defect_rate="0.5"),
    ListingSeed("delai", "Telegram channels", "telegram-channels", "5.0", 0, 88, _OUT, _MANUAL, warranty_hours=12, delivery_hours=6, format="Login:Pass:Email", min_order=1, defect_rate="3"),
    ListingSeed("nick", "Telegram premium аккаунты", "telegram-accounts", "7.5", 64, 12, _IN, _MANUAL, warranty_hours=48, delivery_hours=4),
    ListingSeed("nick", "Telegram каналы (RU)", "telegram-channels", "12.0", 8, 4, _MOD, _MANUAL, delivery_hours=12),
    ListingSeed("nick", "Telegram чаты (SMM)", "telegram-chats", "4.4", 0, 51, _OUT, _AUTO),
    # Discord
    ListingSeed("delai", "Discord accounts", "discord-accounts", "1.5", 300, 120, _IN, _AUTO, format="Login:Pass:Token", min_order=8, defect_rate="1.5"),
    # Instagram
    ListingSeed("nick", "Instagram accounts", "instagram-accounts", "2.8", 96, 41, _IN, _MANUAL, delivery_hours=2, format="Login:Pass:Email:EmailPass", min_order=6),
    ListingSeed("nick", "Instagram аккаунты (аged 2019)", "instagram-accounts", "9.9", 23, 7, _IN, _AUTO, warranty_hours=48),
    ListingSeed("nick", "Instagram каналы", "instagram-channels", "6.2", 0, 0, _BLOCKED, _MANUAL, delivery_hours=8),
    # X (Twitter)
    ListingSeed("nick", "Twitter Autoreg", "twitter-accounts", "3.4", 820, 233, _IN, _AUTO),
    ListingSeed("nick", "Twitter аккаунты (aged)", "twitter-accounts", "8.8", 44, 19, _MOD, _MANUAL, delivery_hours=6),
    ListingSeed("nick", "Twitter каналы (крипто)", "twitter-channels", "15.0", 6, 3, _IN, _MANUAL, warranty_hours=48, delivery_hours=12),
    ListingSeed("nick", "Twitter каналы (NFT)", "twitter-channels", "11.5", 0, 9, _OUT, _MANUAL, delivery_hours=10),
    # VK
    ListingSeed("nick", "Авторег аккаунты ВКонтакте", "vkontakte-communities", "2.0", 8400, 4120, _IN, _MANUAL, delivery_hours=12),
    ListingSeed("nick", "ВКонтакте аккаунты (авто)", "vkontakte-accounts", "2.6", 1200, 610, _IN, _AUTO),
    # One or two listings for every other platform, so each filter returns rows.
    ListingSeed("nick", "Avito аккаунты (с рейтингом)", "avito-accounts", "3.2", 210, 84, _IN, _AUTO),
    ListingSeed("delai", "Google аккаунты (USA)", "google-accounts", "1.9", 340, 160, _IN, _AUTO),
    ListingSeed("nick", "Gmail почты (отлежка)", "google-mails", "2.4", 120, 33, _IN, _AUTO),
    ListingSeed("nick", "LinkedIn аккаунты (aged)", "linkedin-accounts", "6.5", 60, 21, _IN, _MANUAL, delivery_hours=6),
    ListingSeed("delai", "Microsoft аккаунты", "microsoft-accounts", "2.7", 90, 40, _IN, _AUTO),
    ListingSeed("nick", "Outlook почты", "microsoft-mails", "1.6", 300, 205, _IN, _AUTO),
    ListingSeed("delai", "Reddit аккаунты (с кармой)", "reddit-accounts", "2.2", 150, 77, _IN, _AUTO),
    ListingSeed("nick", "Steam аккаунты", "steam-accounts", "4.1", 75, 26, _IN, _AUTO),
    ListingSeed("nick", "TikTok аккаунты", "tiktok-accounts", "2.9", 210, 118, _IN, _AUTO),
    ListingSeed("delai", "TikTok каналы", "tiktok-channels", "9.5", 18, 6, _IN, _MANUAL, delivery_hours=8),
    ListingSeed("delai", "WhatsApp аккаунты", "whatsapp-accounts", "3.6", 130, 59, _IN, _AUTO),
    ListingSeed("nick", "VPN ключи (12 мес.)", "vpn-keys", "5.5", 500, 240, _IN, _AUTO),
    # Awaiting moderation — the admin queue, across both sellers and both modes.
    ListingSeed("nick", "Facebook Autoreg (BM)", "facebook-accounts", "3.32", 120, 0, _MOD, _AUTO),
    ListingSeed("delai", "Discord accounts (aged)", "discord-accounts", "2.5", 60, 0, _MOD, _MANUAL, delivery_hours=4),
)  # fmt: skip


async def is_seeded(session: AsyncSession) -> bool:
    return bool(await session.scalar(select(func.count()).select_from(User)))


async def seed_demo(session: AsyncSession) -> dict[str, int]:
    now = datetime.now(UTC)
    password_hash = hash_password(DEMO_PASSWORD)

    users: dict[str, User] = {}
    for seed in USERS:
        user = User(
            nickname=seed.nickname,
            email=seed.email,
            password_hash=password_hash,
            role=seed.role,
            avatar_url=seed.avatar_url,
            rating=Decimal(seed.rating),
            created_at=now - timedelta(days=seed.registered_days_ago),
            last_seen_at=now,
        )
        if seed.role is Role.SELLER:
            user.seller_profile = SellerProfile(
                working_hours=seed.working_hours,
                privilege=SellerPrivilege.NONE,
                sales_count=seed.sales_count,
                review_count=seed.review_count,
                avg_delivery_hours=seed.avg_delivery_hours,
            )
        users[seed.key] = user
    session.add_all(users.values())

    platforms: dict[str, Category] = {}
    sections: dict[str, Category] = {}
    for position, cat in enumerate(CATEGORIES):
        platform = Category(
            slug=cat.slug,
            title=cat.title,
            icon_url=icon_for(cat.slug),
            position=position,
            min_warranty_hours=cat.min_warranty_hours,
        )
        platforms[cat.slug] = platform
        for section_position, (slug, title) in enumerate(cat.sections):
            section = Category(
                slug=f"{cat.slug}-{slug}", title=title, position=section_position, parent=platform
            )
            sections[section.slug] = section
    session.add_all(platforms.values())
    await session.flush()

    for listing in LISTINGS:
        section = sections[listing.section]
        commission = effective_rules(section, section.parent).commission_percent
        price = Decimal(listing.price)
        on_moderation = listing.status is ProductStatus.ON_MODERATION
        session.add(
            Product(
                seller_id=users[listing.seller].id,
                category_id=section.id,
                title=listing.title,
                description=_DESCRIPTION,
                format=listing.format,
                price=price,
                seller_price=to_seller_price(price, commission),
                commission_percent=commission,
                quantity=listing.stock,
                sold_count=listing.sold,
                min_order=listing.min_order,
                defect_rate=Decimal(listing.defect_rate),
                delivery_mode=listing.mode,
                warranty_hours=listing.warranty_hours,
                delivery_time_hours=listing.delivery_hours,
                status=listing.status,
                moderation_submitted_at=now if on_moderation else None,
            )
        )
    await session.flush()

    return {
        "users": len(users),
        "categories": len(platforms) + len(sections),
        "products": len(LISTINGS),
    }
