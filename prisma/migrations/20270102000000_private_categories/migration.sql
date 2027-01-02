-- Categories used to be shared. Give every user their own copy of each category
-- that is on one of their tasks, then point their tasks at the copies.

-- AlterTable
ALTER TABLE `categories` ADD COLUMN `user_id` INTEGER NULL,
    ADD COLUMN `shared_id` INTEGER NULL;

INSERT INTO `categories` (`title`, `description`, `created_at`, `updated_at`, `user_id`, `shared_id`)
SELECT DISTINCT c.`title`, c.`description`, c.`created_at`, c.`updated_at`, t.`user_id`, c.`id`
FROM `categories` c
JOIN `tasks_categories` tc ON tc.`category_id` = c.`id`
JOIN `tasks` t ON t.`id` = tc.`task_id`;

UPDATE `tasks_categories` tc
JOIN `tasks` t ON t.`id` = tc.`task_id`
JOIN `categories` c ON c.`shared_id` = tc.`category_id` AND c.`user_id` = t.`user_id`
SET tc.`category_id` = c.`id`;

-- What is left are the shared originals. Ones that no task used are lost here,
-- because nothing says who they belong to.
DELETE FROM `categories` WHERE `user_id` IS NULL;

-- AlterTable
ALTER TABLE `categories` DROP COLUMN `shared_id`,
    MODIFY `user_id` INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE `categories` ADD CONSTRAINT `categories_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
