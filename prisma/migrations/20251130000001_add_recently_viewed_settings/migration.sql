-- CreateTable
CREATE TABLE "RecentlyViewedSettings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "heading" TEXT NOT NULL DEFAULT 'Recently viewed',
    "maxItems" INTEGER NOT NULL DEFAULT 6,
    "showPrice" BOOLEAN NOT NULL DEFAULT true,
    "showVendor" BOOLEAN NOT NULL DEFAULT false,
    "showAddToCart" BOOLEAN NOT NULL DEFAULT true,
    "showClearButton" BOOLEAN NOT NULL DEFAULT true,
    "accentColor" TEXT NOT NULL DEFAULT '#008060',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "RecentlyViewedSettings_shop_key" ON "RecentlyViewedSettings"("shop");
