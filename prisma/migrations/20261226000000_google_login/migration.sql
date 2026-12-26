-- DropForeignKey
ALTER TABLE `UserSession` DROP FOREIGN KEY `UserSession_user_id_fkey`;

-- DropIndex
DROP INDEX `UserSession_user_id_fkey` ON `UserSession`;

-- AlterTable
ALTER TABLE `users` ADD COLUMN `avatar` VARCHAR(512) NULL,
    ADD COLUMN `googleId` VARCHAR(191) NULL,
    MODIFY `name` VARCHAR(191) NULL,
    MODIFY `password` VARCHAR(225) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `users_googleId_key` ON `users`(`googleId`);

-- AddForeignKey
ALTER TABLE `UserSession` ADD CONSTRAINT `UserSession_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

