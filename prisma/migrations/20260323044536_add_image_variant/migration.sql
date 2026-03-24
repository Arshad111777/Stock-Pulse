/*
  Warnings:

  - Added the required column `image` to the `LowStock` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `LowStock` table without a default value. This is not possible if the table is not empty.
  - Added the required column `variant` to the `LowStock` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_LowStock" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "variant" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "stock" INTEGER NOT NULL,
    "shop" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_LowStock" ("createdAt", "id", "productId", "shop", "stock", "updatedAt") SELECT "createdAt", "id", "productId", "shop", "stock", "updatedAt" FROM "LowStock";
DROP TABLE "LowStock";
ALTER TABLE "new_LowStock" RENAME TO "LowStock";
CREATE UNIQUE INDEX "LowStock_productId_key" ON "LowStock"("productId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
