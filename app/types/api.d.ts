export interface paths {
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Authenticate with email/login and password */
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["register"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/2fa/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Complete a 2FA challenge started by /auth/login */
        post: operations["verifyTwoFactor"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["refreshToken"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/password/reset-request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestPasswordReset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/password/reset-confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["confirmPasswordReset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getCurrentUser"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listCategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listProducts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Unified search across products and sellers */
        get: operations["search"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/products/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getProduct"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/favorites": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Products the current user favorited */
        get: operations["listFavorites"];
        put?: never;
        post: operations["addFavorite"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/favorites/{productId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["removeFavorite"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/favorites/ids": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Just the ids, for quick lookup on catalog pages */
        get: operations["listFavoriteIds"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sellers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getSellerProfile"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sellers/{id}/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listSellerPublicProducts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sellers/{id}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listSellerReviews"];
        put?: never;
        post: operations["createSellerReview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/cart": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getCart"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/cart/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["addCartItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/cart/items/{itemId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["removeCartItem"];
        options?: never;
        head?: never;
        patch: operations["updateCartItem"];
        trace?: never;
    };
    "/promo/validate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["validatePromo"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOrders"];
        put?: never;
        /** Place an order (fake purchase in Phase 1) */
        post: operations["checkout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Buyer confirms receipt: completes the order and releases the seller's held funds */
        post: operations["confirmOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}/dispute": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Buyer opens a dispute; funds stay held until the seller refunds or the dispute is resolved */
        post: operations["disputeOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/chats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listChats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/chats/{id}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listChatMessages"];
        put?: never;
        post: operations["sendChatMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/support/chat/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listSupportMessages"];
        put?: never;
        post: operations["sendSupportMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/support/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Leave a review about the service (from the support chat) */
        post: operations["createServiceReview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/uploads": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Upload an image (chat attachments, avatars) */
        post: operations["uploadFile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listNotifications"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/notifications/{id}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["markNotificationRead"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Change nickname / avatar / email */
        patch: operations["updateProfile"];
        trace?: never;
    };
    "/me/password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["changePassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/2fa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get QR/secret to enable 2FA */
        get: operations["getTwoFactorSetup"];
        put?: never;
        post: operations["enableTwoFactor"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/transactions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Balance transaction history */
        get: operations["listTransactions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/balance/topup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Add funds to the balance (mock payment in Phase 1) */
        post: operations["topUpBalance"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/balance/promo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Redeem a promo code that credits the balance */
        post: operations["redeemBalancePromo"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The seller's own product tree: categories with subcategory children, each carrying that seller's product count */
        get: operations["listSellerCategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The seller's listings, including on_moderation / blocked ones the storefront hides */
        get: operations["listSellerProducts"];
        put?: never;
        /** Create a listing ('Отправить на модерацию'); it starts in on_moderation */
        post: operations["createSellerProduct"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/products/bulk-delete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Delete the checked listings ('Вы уверены, что хотите удалить выбранный(е) товар(ы)?') */
        post: operations["bulkDeleteSellerProducts"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/products/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getSellerProduct"];
        put?: never;
        post?: never;
        delete: operations["deleteSellerProduct"];
        options?: never;
        head?: never;
        /** Inline edit from the product modal (per-field pencils) */
        patch: operations["updateSellerProduct"];
        trace?: never;
    };
    "/seller/products/{id}/stock": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Uploaded goods for a listing ('Выгрузить товар' modal: Строки | Файлы) */
        get: operations["listStock"];
        put?: never;
        /** Upload goods ('Загрузить товар' modal, three modes) */
        post: operations["uploadStock"];
        delete: operations["deleteStock"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/products/{id}/stock/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Download goods, optionally removing them from the shop */
        post: operations["exportStock"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Orders placed with this seller ('Активные' / 'Завершенные' sub-pages) */
        get: operations["listSellerOrders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/orders/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getSellerOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/orders/{id}/deliver": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 'Доставить заказ': hand the goods over, start the warranty, notify the buyer */
        post: operations["deliverOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/orders/{id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 'Отмена заказа' with a reason; the buyer is refunded in full */
        post: operations["cancelSellerOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/orders/{id}/refund": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 'Возврат средств покупателю' — full or partial; moves the order to refunded */
        post: operations["refundOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/orders/{id}/log": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 'История действий продавца' for one order */
        get: operations["getSellerOrderLog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/promotions/offers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The paid-features store ('Платные возможности') */
        get: operations["listPromotionOffers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/promotions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Active privileges ('Активные' sub-page; only rendered when at least one exists) */
        get: operations["listActivePromotions"];
        put?: never;
        /** Buy a paid feature for one listing; charged to the seller's balance */
        post: operations["purchasePromotion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/promotions/{id}/extend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Extend an active privilege by 7 / 14 / 30 days */
        post: operations["extendPromotion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/payout-methods": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Payment requisites ('Платежные реквизиты') */
        get: operations["listPayoutMethods"];
        put?: never;
        post: operations["createPayoutMethod"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/payout-methods/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deletePayoutMethod"];
        options?: never;
        head?: never;
        patch: operations["updatePayoutMethod"];
        trace?: never;
    };
    "/seller/payouts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Withdrawal history table */
        get: operations["listPayouts"];
        put?: never;
        /** Request a withdrawal to a saved requisite */
        post: operations["createPayout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/payouts/{id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Withdraw a pending request (the '✕' on processing rows) */
        post: operations["cancelPayout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/api-keys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 'Работа с API' */
        get: operations["listApiKeys"];
        put?: never;
        post: operations["createApiKey"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seller/api-keys/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["revokeApiKey"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/chats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Client support inbox ('Диалоги с клиентами'): every support thread opened by a buyer or seller, across all users */
        get: operations["listAdminChats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/moderation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Product moderation queue ('Заявки на модерацию товара'): every listing awaiting a decision, newest first */
        get: operations["listModeration"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/moderation/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Full listing under review, for the moderation modal */
        get: operations["getModerationItem"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Fix a listing before approving it (wrong category, description, price, …). Same body as the seller form. */
        patch: operations["editModerationItem"];
        trace?: never;
    };
    "/admin/moderation/{id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Approve a listing ('Одобрить'): it is published to the catalog and the seller is notified */
        post: operations["approveModeration"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/moderation/{id}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reject a listing ('Отклонить'): a reason is required and shown to the seller */
        post: operations["rejectModeration"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/sellers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** All sellers ('Список продавцов'), searchable by name */
        get: operations["listAdminSellers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/sellers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Seller admin card (balance, hold, paid privilege, withdrawal hold, rating) */
        get: operations["getAdminSeller"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Inline edits from the seller card (balance, privilege, withdrawal hold, rating) */
        patch: operations["updateAdminSeller"];
        trace?: never;
    };
    "/admin/sellers/{id}/warn": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Issue a warning ('Выдать предупреждение'): a reason and a period are required; the seller is notified */
        post: operations["warnSeller"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/sellers/{id}/block": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Block a seller ('Заблокировать'): a reason and a period are required; the account can no longer log in */
        post: operations["blockSeller"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/sellers/{id}/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A seller's catalog as the admin sees it — every status, not just the public ones */
        get: operations["listAdminSellerProducts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/products/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Any listing in full, for the admin product modal opened from a seller's catalog */
        get: operations["adminGetProduct"];
        put?: never;
        post?: never;
        /** Remove a listing ('Удаление товара'): a reason is required and the seller is notified */
        delete: operations["adminDeleteProduct"];
        options?: never;
        head?: never;
        /** Edit any listing from the admin product modal (same body as the seller form) */
        patch: operations["adminUpdateProduct"];
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ApiError: {
            message: string;
            code?: string;
            fields?: {
                [key: string]: string;
            };
        };
        /** @enum {string} */
        Role: "buyer" | "seller" | "admin";
        Money: {
            amount: number;
            /** @default USD */
            currency: string;
        };
        User: {
            id: string;
            nickname: string;
            /** Format: email */
            email: string;
            role: components["schemas"]["Role"];
            avatarUrl?: string;
            rating?: number;
            balance?: components["schemas"]["Money"];
            /** @description Sellers only: funds from paid-but-undelivered orders. Released to `balance` when the order completes, returned to the buyer when it is cancelled or refunded. */
            hold?: components["schemas"]["Money"];
            warnings?: components["schemas"]["Warnings"];
            /** @default false */
            twoFactorEnabled: boolean;
            /** @description Set by an admin block (absent/false otherwise). A blocked account cannot log in. */
            blocked?: boolean;
            /** Format: date-time */
            createdAt?: string;
        };
        Warnings: {
            count: number;
            /**
             * Format: date-time
             * @description When the warnings lapse; the UI renders the remaining days.
             */
            expiresAt?: string;
        };
        AuthTokens: {
            accessToken: string;
            refreshToken: string;
            /** @description Access token TTL in seconds */
            expiresIn?: number;
        };
        Session: {
            user: components["schemas"]["User"];
            tokens: components["schemas"]["AuthTokens"];
        };
        LoginRequest: {
            /** @description Email or username */
            login: string;
            password: string;
        };
        LoginResult: components["schemas"]["Session"] | components["schemas"]["TwoFactorChallenge"];
        TwoFactorChallenge: {
            /** @constant */
            twoFactorRequired: true;
            challengeId: string;
        };
        TwoFactorRequest: {
            challengeId?: string;
            /** @description 6-digit TOTP code */
            code: string;
        };
        TwoFactorSetup: {
            secret: string;
            /** @description otpauth:// URL for QR rendering */
            otpauthUrl: string;
        };
        RegisterRequest: {
            nickname: string;
            /** Format: email */
            email: string;
            password: string;
            role?: components["schemas"]["Role"];
        };
        Category: {
            id: string;
            slug: string;
            title: string;
            iconUrl?: string;
            productCount?: number;
            children?: components["schemas"]["Category"][];
            rules?: components["schemas"]["CategoryRules"];
        };
        /** @description Per-category listing limits the seller form validates against and renders as hints. */
        CategoryRules: {
            /** @description e.g. 12 — 'Минимальное время гарантии на данный товар: 12 час.' */
            minWarrantyHours?: number;
            /** @description e.g. 12 — 'Максимальное время выдачи данного товара: 12 час.' */
            maxDeliveryHours?: number;
            /** @description e.g. 1 — 'Минимальное кол-во товара для продажи: 1 шт.' */
            minQuantity?: number;
            /** @description Store commission withheld from the shop price, e.g. 24 */
            commissionPercent?: number;
        };
        /** @enum {string} */
        ProductSort: "relevance" | "price_asc" | "price_desc" | "newest" | "rating";
        /**
         * @description in_stock 'Активен' | out_of_stock 'Закончился товар' | on_moderation 'На модерации' | blocked 'Заблокирован' | hidden (seller-hidden). Only in_stock / out_of_stock are publicly listable.
         * @enum {string}
         */
        ProductStatus: "in_stock" | "out_of_stock" | "on_moderation" | "blocked" | "hidden";
        /**
         * @description auto 'Автоматический' — handed over instantly from uploaded stock. manual 'Ручная выдача' — the seller delivers by hand within deliveryTimeHours.
         * @enum {string}
         */
        DeliveryMode: "auto" | "manual";
        ProductListItem: {
            id: string;
            title: string;
            description?: string;
            price: components["schemas"]["Money"];
            iconUrl?: string;
            category?: string;
            subcategory?: string;
            sellerId: string;
            sellerName?: string;
            stock?: number;
            soldCount?: number;
            status: components["schemas"]["ProductStatus"];
            deliveryMode?: components["schemas"]["DeliveryMode"];
            /** @description Active paid promotions; the storefront highlights and ranks by these. */
            promotions?: components["schemas"]["PromotionKind"][];
        };
        ProductDetail: components["schemas"]["ProductListItem"] & {
            /** @description Delivery format, e.g. Login:Pass:Email */
            format?: string;
            seller?: components["schemas"]["SellerSummary"];
            gallery?: string[];
            /** @description Minimum purchasable quantity, e.g. 12 */
            minOrder?: number;
            /** @description Percentage of defective items, e.g. 1 */
            defectRate?: number;
            /** @description Display label, e.g. 'Ручная выдача' | 'Автовыдача'. Derived from deliveryMode. */
            deliveryMethod?: string;
            deliveryMode?: components["schemas"]["DeliveryMode"];
            /** @description Display label, e.g. '24 часа'. Derived from warrantyHours. */
            warranty?: string;
            /** @description Canonical post-purchase warranty window in hours. The form renders it as days when divisible by 24. */
            warrantyHours?: number;
            /** @description Display label, e.g. '3 часа'. Derived from deliveryTimeHours. */
            deliveryTime?: string;
            /** @description Canonical promised delivery window in hours (manual delivery only). */
            deliveryTimeHours?: number;
            /** @description What the seller receives per unit ('Ваша цена'). `price` is the shop price the buyer pays: price = sellerPrice / (1 - commissionPercent/100). */
            sellerPrice?: components["schemas"]["Money"];
            /** @description Store commission withheld from the shop price, e.g. 24 */
            commissionPercent?: number;
        };
        ProductPage: {
            items: components["schemas"]["ProductListItem"][];
            pagination: components["schemas"]["Pagination"];
        };
        SellerSummary: {
            id: string;
            nickname: string;
            avatarUrl?: string;
            rating: number;
            online?: boolean;
            salesCount?: number;
        };
        SellerProfile: components["schemas"]["SellerSummary"] & {
            /** @description e.g. '12 часов' */
            avgDeliveryTime?: string;
            /** @description e.g. '10:00-22:00 (GMT +3)' */
            workingHours?: string;
            reviewCount?: number;
            /** Format: date-time */
            lastSeenAt?: string;
        };
        SearchResults: {
            query?: string;
            products: components["schemas"]["ProductListItem"][];
            sellers: components["schemas"]["SellerSummary"][];
        };
        Review: {
            id: string;
            author: components["schemas"]["SellerSummary"];
            rating: number;
            text: string;
            productId?: string;
            productTitle?: string;
            /** Format: date-time */
            createdAt: string;
        };
        ReviewInput: {
            rating: number;
            text: string;
            orderId?: string;
            productId?: string;
        };
        ReviewPage: {
            items: components["schemas"]["Review"][];
            pagination: components["schemas"]["Pagination"];
        };
        CartItem: {
            id: string;
            product: components["schemas"]["ProductListItem"];
            quantity: number;
            lineTotal: components["schemas"]["Money"];
        };
        Cart: {
            items: components["schemas"]["CartItem"][];
            subtotal: components["schemas"]["Money"];
            discount?: components["schemas"]["Money"];
            total: components["schemas"]["Money"];
            promo?: components["schemas"]["PromoValidation"];
        };
        AddCartItem: {
            productId: string;
            /** @default 1 */
            quantity: number;
        };
        PromoValidation: {
            code: string;
            valid: boolean;
            /** @enum {string} */
            discountType?: "percent" | "fixed";
            discountValue?: number;
            message?: string;
        };
        /**
         * @description Lifecycle: created -> paid -> (auto) delivered | (manual) delivering -> delivered -> completed. Terminal: cancelled, refunded. UI labels/colors: delivering 'Доставляется' #FFC700, delivered 'Доставлен' #FF6600, completed 'Завершен' #22B242, disputed 'Идет спор' #FF3A3A, refunded 'Возврат' #3ABCFF, cancelled 'Отменен' #9E9E9E.
         * @enum {string}
         */
        OrderStatus: "created" | "paid" | "delivering" | "delivered" | "disputed" | "refunded" | "completed" | "cancelled";
        /**
         * @description not_started 'Не началась' | active 'Действует' | expired 'Истекла'
         * @enum {string}
         */
        WarrantyStatus: "not_started" | "active" | "expired";
        BuyerSummary: {
            id: string;
            nickname: string;
            avatarUrl?: string;
            rating?: number;
            online?: boolean;
        };
        DeliveredFile: {
            id: string;
            /** @description e.g. 'Архив.rar' */
            name: string;
            url?: string;
            sizeBytes?: number;
            warrantyStatus: components["schemas"]["WarrantyStatus"];
            /** Format: date-time */
            warrantyStartsAt?: string;
            /** Format: date-time */
            warrantyEndsAt?: string;
        };
        OrderRefund: {
            amount: components["schemas"]["Money"];
            /** @description True when the whole order total was returned. */
            full?: boolean;
            /** Format: date-time */
            at: string;
        };
        SellerActionLogEntry: {
            id: string;
            /** @description Human-readable action, e.g. 'Заказ доставлен (3123 шт.)' */
            action: string;
            /** Format: date-time */
            at: string;
            note?: string;
        };
        OrderItem: {
            productId: string;
            title: string;
            description?: string;
            iconUrl?: string;
            /** @description Category label shown as a chip on the order card, e.g. 'Vkontakte' */
            category?: string;
            /** @description Subcategory chip, e.g. 'Сообщества' */
            subcategory?: string;
            quantity: number;
            price: components["schemas"]["Money"];
            /** @description The purchased account data, delivered via chat/order */
            deliveredPayload?: string;
        };
        Order: {
            id: string;
            /** @description Human-facing order number shown on cards and in chat, e.g. 'D3146P13' */
            orderNo?: string;
            status: components["schemas"]["OrderStatus"];
            items: components["schemas"]["OrderItem"][];
            seller?: components["schemas"]["SellerSummary"];
            sellerId?: string;
            /** @description Shown to the seller as 'Информация о покупателе'. */
            buyer?: components["schemas"]["BuyerSummary"];
            buyerId?: string;
            deliveryMode?: components["schemas"]["DeliveryMode"];
            subtotal?: components["schemas"]["Money"];
            discount?: components["schemas"]["Money"];
            total: components["schemas"]["Money"];
            promoCode?: string;
            chatId?: string;
            /** Format: date-time */
            createdAt: string;
            /**
             * Format: date-time
             * @description Manual delivery deadline (createdAt + product deliveryTimeHours).
             */
            deliverBy?: string;
            /** Format: date-time */
            deliveredAt?: string;
            deliveredQuantity?: number;
            /**
             * Format: date-time
             * @description Runs from deliveredAt for the product's warrantyHours. The card shows 'Гарантия: Действует' while in the future.
             */
            warrantyEndsAt?: string;
            deliveredFiles?: components["schemas"]["DeliveredFile"][];
            cancelReason?: string;
            disputeReason?: string;
            refund?: components["schemas"]["OrderRefund"];
            timeline?: components["schemas"]["OrderEvent"][];
        };
        DeliverOrderRequest: {
            /** @description Units handed over, capped at the ordered quantity. */
            quantity: number;
            /** @description Uploaded goods files (.txt, .zip, .rar). */
            uploadIds?: string[];
            /** @description Goods handed over as text lines instead of files. */
            lines?: string[];
        };
        CancelOrderRequest: {
            /** @description 'Введите причину отмены заказа' — shown to the buyer. */
            reason: string;
        };
        RefundOrderRequest: {
            /** @description Partial refund amount. Ignored when `full` is true. */
            amount?: number;
            /**
             * @description 'Полный возврат средств' — refunds the whole order total.
             * @default false
             */
            full: boolean;
        };
        DisputeOrderRequest: {
            reason: string;
        };
        OrderEvent: {
            status: components["schemas"]["OrderStatus"];
            /** Format: date-time */
            at: string;
            note?: string;
        };
        CheckoutRequest: {
            promoCode?: string;
            /**
             * @default balance
             * @enum {string}
             */
            paymentMethod: "balance" | "card" | "crypto";
            /** @description Direct buy-now: when set, the order is created for this single product instead of the current cart. */
            productId?: string;
            /**
             * @description Quantity for a direct buy-now order (ignored for cart checkout).
             * @default 1
             */
            quantity: number;
        };
        /** @enum {string} */
        ChatKind: "seller" | "support" | "dispute";
        ChatSummary: {
            id: string;
            kind: components["schemas"]["ChatKind"];
            title: string;
            avatarUrl?: string;
            lastMessage?: string;
            unread?: number;
            /** @description Related order number shown in the chat header */
            orderNo?: string;
            /** @description Related order; lets the dispute chat open the order card and the refund modal. */
            orderId?: string;
            online?: boolean;
            /** Format: date-time */
            updatedAt?: string;
        };
        /**
         * @description Perspective-relative: the server projects the viewer's own messages to `me`, so a buyer sees the seller's messages as `seller` and a seller sees the buyer's as `buyer`.
         * @enum {string}
         */
        ChatMessageAuthor: "me" | "buyer" | "seller" | "support" | "system";
        ChatMessage: {
            id: string;
            chatId?: string;
            author: components["schemas"]["ChatMessageAuthor"];
            text?: string;
            imageUrl?: string;
            /** @description Delivered goods (seller hands over the account here) */
            productPayload?: string;
            /** Format: date-time */
            createdAt: string;
        };
        SendMessage: {
            text?: string;
            imageUploadId?: string;
        };
        Upload: {
            id: string;
            url: string;
            mimeType?: string;
        };
        /** @enum {string} */
        NotificationType: "order" | "chat" | "review" | "system" | "promo";
        Notification: {
            id: string;
            type: components["schemas"]["NotificationType"];
            title: string;
            body?: string;
            read: boolean;
            link?: string;
            /** Format: date-time */
            createdAt: string;
        };
        UpdateProfile: {
            nickname?: string;
            /** Format: email */
            email?: string;
            avatarUploadId?: string;
        };
        Pagination: {
            page: number;
            pageSize: number;
            total: number;
            totalPages?: number;
        };
        FavoriteIds: {
            ids: string[];
        };
        /**
         * @description Buyer: topup, purchase, promo, refund. Seller: sale (order completed), promotion (paid feature bought), payout (funds withdrawn).
         * @enum {string}
         */
        TransactionType: "topup" | "purchase" | "promo" | "refund" | "sale" | "promotion" | "payout";
        Transaction: {
            id: string;
            type: components["schemas"]["TransactionType"];
            amount: components["schemas"]["Money"];
            description?: string;
            balanceAfter?: components["schemas"]["Money"];
            /** Format: date-time */
            createdAt: string;
        };
        BalancePromoResult: {
            valid: boolean;
            message?: string;
            amount?: components["schemas"]["Money"];
            balance?: components["schemas"]["Money"];
        };
        SellerProductInput: {
            /** @description 'Название товара' */
            title: string;
            categoryId: string;
            subcategoryId: string;
            description?: string;
            /** @description 'Гарантия после покупки'. Must be >= the category's minWarrantyHours. */
            warrantyHours: number;
            /** @description 'Ваша цена' per unit. The shop price is derived with the category commission. */
            sellerPrice: number;
            deliveryMode: components["schemas"]["DeliveryMode"];
            /** @description 'Время доставки товара' — required for manual delivery, must be <= the category's maxDeliveryHours. */
            deliveryTimeHours?: number;
            /** @description 'Количество товара для продажи' — manual delivery only; auto stock comes from uploads. */
            quantity?: number;
        };
        /** @enum {string} */
        StockItemType: "line" | "file";
        StockItem: {
            id: string;
            type: components["schemas"]["StockItemType"];
            /** @description Line goods: one sellable unit of text ('Содержимое строки'). */
            content?: string;
            /** @description File goods: e.g. 'Архив.rar' */
            fileName?: string;
            url?: string;
            sizeBytes?: number;
            /** @default false */
            sold: boolean;
            /** Format: date-time */
            createdAt: string;
        };
        StockPage: {
            items: components["schemas"]["StockItem"][];
            pagination: components["schemas"]["Pagination"];
        };
        /** @description The three upload modes of the seller's stock modal. */
        StockUploadRequest: {
            /**
             * @description lines 'Загрузить товар строками' — each line is one unit. files 'Загрузить товар через файл(ы)' — each file is one unit. text_file 'Загрузить товар через текстовый файл' — each line of the file is one unit.
             * @enum {string}
             */
            mode: "lines" | "files" | "text_file";
            lines?: string[];
            uploadIds?: string[];
            textFileUploadId?: string;
        };
        StockExportRequest: {
            ids: string[];
            /**
             * @description 'Выгрузить файл(ы) с удалением из магазина' when true, 'без удаления' when false.
             * @default false
             */
            deleteAfter: boolean;
        };
        StockExportResult: {
            items: components["schemas"]["StockItem"][];
            deleted?: boolean;
        };
        /**
         * @description highlight 'Выделение товара цветом на главной' | top 'Поднятие товара в ТОП на главной' | category_top 'Поднятие в ТОП категории' | badge 'Значок Рекомендуем'
         * @enum {string}
         */
        PromotionKind: "highlight" | "top" | "category_top" | "badge";
        /**
         * @description expiring_soon 'Скоро истекает' — fewer than 7 days left.
         * @enum {string}
         */
        PromotionStatus: "active" | "expiring_soon" | "expired";
        PromotionPrice: {
            /** @enum {integer} */
            days: 7 | 14 | 30;
            price: components["schemas"]["Money"];
        };
        PromotionOffer: {
            kind: components["schemas"]["PromotionKind"];
            title: string;
            description?: string;
            iconUrl?: string;
            prices: components["schemas"]["PromotionPrice"][];
        };
        ActivePromotion: {
            id: string;
            kind: components["schemas"]["PromotionKind"];
            title?: string;
            productId: string;
            productTitle?: string;
            productIconUrl?: string;
            /** Format: date-time */
            startedAt?: string;
            /** Format: date-time */
            expiresAt: string;
            status: components["schemas"]["PromotionStatus"];
        };
        PurchasePromotionRequest: {
            productId: string;
            kind: components["schemas"]["PromotionKind"];
            /** @enum {integer} */
            days: 7 | 14 | 30;
        };
        ExtendPromotionRequest: {
            /** @enum {integer} */
            days: 7 | 14 | 30;
        };
        /** @enum {string} */
        PayoutMethodType: "card" | "crypto" | "wallet";
        PayoutMethod: {
            id: string;
            type: components["schemas"]["PayoutMethodType"];
            /** @description e.g. 'Банковская карта' */
            label: string;
            /** @description Masked destination, e.g. '**** **** **** 4242' */
            details: string;
            isDefault?: boolean;
            /** Format: date-time */
            createdAt?: string;
        };
        PayoutMethodInput: {
            type: components["schemas"]["PayoutMethodType"];
            label?: string;
            details: string;
            isDefault?: boolean;
        };
        /**
         * @description paid 'Выплачено' #22B242 | processing 'В обработке' #FFC700 | rejected 'Отклонено' #FF3A3A
         * @enum {string}
         */
        PayoutStatus: "paid" | "processing" | "rejected";
        PayoutRequest: {
            /** @description 'ID платежа', e.g. 'D3146P13' */
            id: string;
            methodId?: string;
            /** @description 'Платежный метод', e.g. 'Банковская карта' */
            methodLabel?: string;
            amount: components["schemas"]["Money"];
            status: components["schemas"]["PayoutStatus"];
            /**
             * Format: date-time
             * @description 'Дата создания заявки'
             */
            createdAt: string;
            /**
             * Format: date-time
             * @description 'Дата выплаты'; absent while processing/rejected.
             */
            paidAt?: string;
            /** @description Shown behind the '?' control on rejected rows. */
            rejectionReason?: string;
        };
        CreatePayoutRequest: {
            methodId: string;
            amount: number;
        };
        ApiKey: {
            id: string;
            label: string;
            /** @description Masked except right after creation. */
            token: string;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            lastUsedAt?: string;
        };
        CreateApiKeyRequest: {
            label: string;
        };
        ReasonRequest: {
            /** @description Free-text reason shown to the affected seller ('Причина отказа' / 'причину удаления'). */
            reason: string;
        };
        ModerateUserRequest: {
            /** @description 'Напишите причину предупреждения' / 'причину блокировки'. */
            reason: string;
            /** @description 'Период предупреждения' / 'Период блокировки' in days. */
            days: number;
        };
        /**
         * @description Paid privilege tier ('Платные привилегии'): none 'Нет' | vip 'VIP' | premium 'Премиум' | god 'Бог'.
         * @enum {string}
         */
        SellerPrivilege: "none" | "vip" | "premium" | "god";
        AdminSellerListItem: {
            id: string;
            nickname: string;
            avatarUrl?: string;
            rating: number;
            online?: boolean;
            /**
             * Format: date-time
             * @description Renders as 'Был в сети 12.05.2024 в 18:12' when offline.
             */
            lastSeenAt?: string;
            /** @default false */
            blocked: boolean;
        };
        AdminSellerDetail: components["schemas"]["AdminSellerListItem"] & {
            balance?: components["schemas"]["Money"];
            /** @description Funds held in escrow by unfinished orders. */
            hold?: components["schemas"]["Money"];
            privilege?: components["schemas"]["SellerPrivilege"];
            /** @description 'Холд на вывод средств' — days a payout is held before it can be withdrawn. */
            holdDays?: number;
            productCount?: number;
            warnings?: components["schemas"]["Warnings"];
        };
        /** @description Every field optional — only what the admin edited is sent. */
        AdminSellerUpdate: {
            /** @description New available balance amount. */
            balance?: number;
            privilege?: components["schemas"]["SellerPrivilege"];
            holdDays?: number;
            rating?: number;
        };
        AdminModerationItem: {
            /** @description Product id; opens the moderation modal. */
            id: string;
            /** @description Short code shown in the ID column, e.g. '1234D3'. */
            displayId?: string;
            title: string;
            iconUrl?: string;
            sellerId?: string;
            sellerName?: string;
            /** @description 'Facebook | Аккаунты' — resolved category / subcategory titles. */
            categoryLabel?: string;
            price: components["schemas"]["Money"];
            /** Format: date-time */
            createdAt: string;
        };
        AdminModerationPage: {
            items: components["schemas"]["AdminModerationItem"][];
            pagination: components["schemas"]["Pagination"];
        };
    };
    responses: {
        /** @description Error */
        Error: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApiError"];
            };
        };
    };
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description Logged in, or 2FA challenge required */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginResult"];
                };
            };
            401: components["responses"]["Error"];
        };
    };
    register: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegisterRequest"];
            };
        };
        responses: {
            /** @description Account created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Session"];
                };
            };
            409: components["responses"]["Error"];
        };
    };
    verifyTwoFactor: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TwoFactorRequest"];
            };
        };
        responses: {
            /** @description Verified */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Session"];
                };
            };
            401: components["responses"]["Error"];
        };
    };
    refreshToken: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    refreshToken: string;
                };
            };
        };
        responses: {
            /** @description New tokens */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AuthTokens"];
                };
            };
            401: components["responses"]["Error"];
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Logged out */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    requestPasswordReset: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: email */
                    email: string;
                };
            };
        };
        responses: {
            /** @description Reset email queued if the account exists */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    confirmPasswordReset: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    token: string;
                    password: string;
                };
            };
        };
        responses: {
            /** @description Password changed */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Error"];
        };
    };
    getCurrentUser: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Current user */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
            401: components["responses"]["Error"];
        };
    };
    listCategories: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Category tree */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Category"][];
                };
            };
        };
    };
    listProducts: {
        parameters: {
            query?: {
                category?: string;
                q?: string;
                minPrice?: number;
                maxPrice?: number;
                inStock?: boolean;
                sort?: components["schemas"]["ProductSort"];
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated products */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductPage"];
                };
            };
        };
    };
    search: {
        parameters: {
            query: {
                q: string;
                category?: string;
                minPrice?: number;
                maxPrice?: number;
                sort?: components["schemas"]["ProductSort"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Mixed results */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SearchResults"];
                };
            };
        };
    };
    getProduct: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Product detail */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductDetail"];
                };
            };
            404: components["responses"]["Error"];
        };
    };
    listFavorites: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Favorited products */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductListItem"][];
                };
            };
        };
    };
    addFavorite: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    productId: string;
                };
            };
        };
        responses: {
            /** @description Updated favorite ids */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FavoriteIds"];
                };
            };
        };
    };
    removeFavorite: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Updated favorite ids */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FavoriteIds"];
                };
            };
        };
    };
    listFavoriteIds: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Favorite product ids */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FavoriteIds"];
                };
            };
        };
    };
    getSellerProfile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Public seller profile */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SellerProfile"];
                };
            };
            404: components["responses"]["Error"];
        };
    };
    listSellerPublicProducts: {
        parameters: {
            query?: {
                q?: string;
                page?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Seller catalog */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductPage"];
                };
            };
        };
    };
    listSellerReviews: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Reviews */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReviewPage"];
                };
            };
        };
    };
    createSellerReview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewInput"];
            };
        };
        responses: {
            /** @description Review created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Review"];
                };
            };
            403: components["responses"]["Error"];
        };
    };
    getCart: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Cart */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Cart"];
                };
            };
        };
    };
    addCartItem: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddCartItem"];
            };
        };
        responses: {
            /** @description Updated cart */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Cart"];
                };
            };
        };
    };
    removeCartItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                itemId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Updated cart */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Cart"];
                };
            };
        };
    };
    updateCartItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                itemId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    quantity?: number;
                };
            };
        };
        responses: {
            /** @description Updated cart */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Cart"];
                };
            };
        };
    };
    validatePromo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                };
            };
        };
        responses: {
            /** @description Promo evaluation */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromoValidation"];
                };
            };
        };
    };
    listOrders: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Orders */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Order"][];
                };
            };
        };
    };
    checkout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CheckoutRequest"];
            };
        };
        responses: {
            /** @description Order created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Order"];
                };
            };
        };
    };
    getOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Order */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Order"];
                };
            };
            404: components["responses"]["Error"];
        };
    };
    confirmOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Completed order */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Order"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    disputeOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DisputeOrderRequest"];
            };
        };
        responses: {
            /** @description Disputed order */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Order"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    listChats: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Chat threads */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChatSummary"][];
                };
            };
        };
    };
    listChatMessages: {
        parameters: {
            query?: {
                /** @description Return messages after this id (polling cursor) */
                after?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Messages */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChatMessage"][];
                };
            };
        };
    };
    sendChatMessage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendMessage"];
            };
        };
        responses: {
            /** @description Message sent */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChatMessage"];
                };
            };
        };
    };
    listSupportMessages: {
        parameters: {
            query?: {
                after?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Support messages */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChatMessage"][];
                };
            };
        };
    };
    sendSupportMessage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendMessage"];
            };
        };
        responses: {
            /** @description Message sent */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChatMessage"];
                };
            };
        };
    };
    createServiceReview: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewInput"];
            };
        };
        responses: {
            /** @description Service review created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Review"];
                };
            };
        };
    };
    uploadFile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file?: string;
                };
            };
        };
        responses: {
            /** @description Uploaded */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Upload"];
                };
            };
        };
    };
    listNotifications: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Notifications */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Notification"][];
                };
            };
        };
    };
    markNotificationRead: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Marked read */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    updateProfile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProfile"];
            };
        };
        responses: {
            /** @description Updated user */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
        };
    };
    changePassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    currentPassword: string;
                    newPassword: string;
                };
            };
        };
        responses: {
            /** @description Password changed */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Error"];
        };
    };
    getTwoFactorSetup: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 2FA setup payload */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TwoFactorSetup"];
                };
            };
        };
    };
    enableTwoFactor: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TwoFactorRequest"];
            };
        };
        responses: {
            /** @description 2FA enabled */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Error"];
        };
    };
    listTransactions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Transactions, newest first */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Transaction"][];
                };
            };
        };
    };
    topUpBalance: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    amount: number;
                    /** @enum {string} */
                    method?: "card" | "crypto";
                };
            };
        };
        responses: {
            /** @description Updated user with new balance */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    redeemBalancePromo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                };
            };
        };
        responses: {
            /** @description Redemption result */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BalancePromoResult"];
                };
            };
        };
    };
    listSellerCategories: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Categories with children and productCount scoped to this seller */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Category"][];
                };
            };
            403: components["responses"]["Error"];
        };
    };
    listSellerProducts: {
        parameters: {
            query?: {
                category?: string;
                subcategory?: string;
                status?: components["schemas"]["ProductStatus"];
                q?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Seller products */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductPage"];
                };
            };
            403: components["responses"]["Error"];
        };
    };
    createSellerProduct: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SellerProductInput"];
            };
        };
        responses: {
            /** @description Created listing */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductDetail"];
                };
            };
            400: components["responses"]["Error"];
            403: components["responses"]["Error"];
        };
    };
    bulkDeleteSellerProducts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    ids: string[];
                };
            };
        };
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: components["responses"]["Error"];
        };
    };
    getSellerProduct: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Listing */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductDetail"];
                };
            };
            404: components["responses"]["Error"];
        };
    };
    deleteSellerProduct: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: components["responses"]["Error"];
        };
    };
    updateSellerProduct: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SellerProductInput"];
            };
        };
        responses: {
            /** @description Updated listing */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductDetail"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    listStock: {
        parameters: {
            query?: {
                type?: components["schemas"]["StockItemType"];
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Stock */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StockPage"];
                };
            };
            403: components["responses"]["Error"];
        };
    };
    uploadStock: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StockUploadRequest"];
            };
        };
        responses: {
            /** @description Stock after upload */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StockPage"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    deleteStock: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    ids: string[];
                };
            };
        };
        responses: {
            /** @description Stock after deletion */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StockPage"];
                };
            };
        };
    };
    exportStock: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StockExportRequest"];
            };
        };
        responses: {
            /** @description Exported goods */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StockExportResult"];
                };
            };
        };
    };
    listSellerOrders: {
        parameters: {
            query?: {
                /** @description active = delivering/delivered/disputed; completed = completed/cancelled/refunded */
                scope?: "active" | "completed";
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Seller orders, newest first */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Order"][];
                };
            };
            403: components["responses"]["Error"];
        };
    };
    getSellerOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Order */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Order"];
                };
            };
            404: components["responses"]["Error"];
        };
    };
    deliverOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeliverOrderRequest"];
            };
        };
        responses: {
            /** @description Delivered order */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Order"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    cancelSellerOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CancelOrderRequest"];
            };
        };
        responses: {
            /** @description Cancelled order */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Order"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    refundOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefundOrderRequest"];
            };
        };
        responses: {
            /** @description Refunded order */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Order"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    getSellerOrderLog: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Action log, newest first */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SellerActionLogEntry"][];
                };
            };
        };
    };
    listPromotionOffers: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Offers */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromotionOffer"][];
                };
            };
        };
    };
    listActivePromotions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Active promotions */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActivePromotion"][];
                };
            };
        };
    };
    purchasePromotion: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PurchasePromotionRequest"];
            };
        };
        responses: {
            /** @description Purchased promotion */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActivePromotion"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    extendPromotion: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ExtendPromotionRequest"];
            };
        };
        responses: {
            /** @description Extended promotion */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActivePromotion"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    listPayoutMethods: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Payout methods */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PayoutMethod"][];
                };
            };
        };
    };
    createPayoutMethod: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PayoutMethodInput"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PayoutMethod"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    deletePayoutMethod: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    updatePayoutMethod: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PayoutMethodInput"];
            };
        };
        responses: {
            /** @description Updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PayoutMethod"];
                };
            };
        };
    };
    listPayouts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Payout requests, newest first */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PayoutRequest"][];
                };
            };
        };
    };
    createPayout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePayoutRequest"];
            };
        };
        responses: {
            /** @description Created request */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PayoutRequest"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    cancelPayout: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Cancelled */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Error"];
        };
    };
    listApiKeys: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description API keys */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiKey"][];
                };
            };
        };
    };
    createApiKey: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateApiKeyRequest"];
            };
        };
        responses: {
            /** @description Created key (token shown once, unmasked) */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiKey"];
                };
            };
        };
    };
    revokeApiKey: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Revoked */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    listAdminChats: {
        parameters: {
            query?: {
                /** @description Filter by client name or order number */
                q?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Support threads */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChatSummary"][];
                };
            };
            403: components["responses"]["Error"];
        };
    };
    listModeration: {
        parameters: {
            query?: {
                q?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Moderation queue */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminModerationPage"];
                };
            };
            403: components["responses"]["Error"];
        };
    };
    getModerationItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Listing */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductDetail"];
                };
            };
            404: components["responses"]["Error"];
        };
    };
    editModerationItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SellerProductInput"];
            };
        };
        responses: {
            /** @description Updated listing */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductDetail"];
                };
            };
            400: components["responses"]["Error"];
            404: components["responses"]["Error"];
        };
    };
    approveModeration: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published listing */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductDetail"];
                };
            };
            404: components["responses"]["Error"];
        };
    };
    rejectModeration: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReasonRequest"];
            };
        };
        responses: {
            /** @description Rejected listing */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductDetail"];
                };
            };
            400: components["responses"]["Error"];
            404: components["responses"]["Error"];
        };
    };
    listAdminSellers: {
        parameters: {
            query?: {
                q?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sellers */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminSellerListItem"][];
                };
            };
            403: components["responses"]["Error"];
        };
    };
    getAdminSeller: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Seller */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminSellerDetail"];
                };
            };
            404: components["responses"]["Error"];
        };
    };
    updateAdminSeller: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminSellerUpdate"];
            };
        };
        responses: {
            /** @description Updated seller */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminSellerDetail"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    warnSeller: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModerateUserRequest"];
            };
        };
        responses: {
            /** @description Seller after the warning */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminSellerDetail"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    blockSeller: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModerateUserRequest"];
            };
        };
        responses: {
            /** @description Seller after the block */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminSellerDetail"];
                };
            };
            400: components["responses"]["Error"];
        };
    };
    listAdminSellerProducts: {
        parameters: {
            query?: {
                q?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Seller products */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductPage"];
                };
            };
            404: components["responses"]["Error"];
        };
    };
    adminGetProduct: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Listing */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductDetail"];
                };
            };
            404: components["responses"]["Error"];
        };
    };
    adminDeleteProduct: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReasonRequest"];
            };
        };
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Error"];
            404: components["responses"]["Error"];
        };
    };
    adminUpdateProduct: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SellerProductInput"];
            };
        };
        responses: {
            /** @description Updated listing */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductDetail"];
                };
            };
            400: components["responses"]["Error"];
            404: components["responses"]["Error"];
        };
    };
}
