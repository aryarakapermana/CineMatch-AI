-- ============================================================================
-- CineMatch AI — MySQL Database Dump (phpMyAdmin Ready)
-- Compatible with MySQL 5.7+, MySQL 8.0+, and MariaDB 10.2+ (XAMPP / Laragon)
-- ============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `cinematch_ai`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cinematch_ai`;

DROP TABLE IF EXISTS `recommendation_history`;
DROP TABLE IF EXISTS `watchlist`;
DROP TABLE IF EXISTS `movies`;
DROP TABLE IF EXISTS `users`;

-- ----------------------------------------------------------------------------
-- Table: users (Authentication & User Language Preference)
-- ----------------------------------------------------------------------------
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `preferred_language` ENUM('en', 'id') NOT NULL DEFAULT 'en',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table: movies (TMDB 5000 Catalog — 4,803 Movies)
-- ----------------------------------------------------------------------------
CREATE TABLE `movies` (
  `id` INT UNSIGNED NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `genres` TEXT NOT NULL,
  `overview` TEXT NULL,
  `release_date` VARCHAR(20) NOT NULL DEFAULT '',
  `vote_average` DECIMAL(4,2) NOT NULL DEFAULT 0.00,
  `vote_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `popularity` DECIMAL(10,4) NOT NULL DEFAULT 0.0000,
  `director` VARCHAR(191) NOT NULL DEFAULT '',
  `cast_list` TEXT NOT NULL,
  `poster_path` VARCHAR(255) NOT NULL DEFAULT '',
  `backdrop_path` VARCHAR(255) NOT NULL DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_movies_title` (`title`(191)),
  KEY `idx_movies_popularity` (`popularity`),
  KEY `idx_movies_vote_average` (`vote_average`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table: watchlist (Saved Movies per User)
-- ----------------------------------------------------------------------------
CREATE TABLE `watchlist` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `movie_id` INT UNSIGNED NOT NULL,
  `added_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_watchlist_user_movie` (`user_id`, `movie_id`),
  KEY `idx_watchlist_user_added` (`user_id`, `added_at`),
  CONSTRAINT `fk_watchlist_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_watchlist_movie`
    FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table: recommendation_history (AI Match Query Log)
-- ----------------------------------------------------------------------------
CREATE TABLE `recommendation_history` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `source_movie_id` INT UNSIGNED NOT NULL,
  `top_n` TINYINT UNSIGNED NOT NULL DEFAULT 10,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_rec_history_user_created` (`user_id`, `created_at`),
  CONSTRAINT `fk_rec_history_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_rec_history_movie`
    FOREIGN KEY (`source_movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Demo User Account (Email: demo@cinematch.ai | Password: cinematch123)
-- ----------------------------------------------------------------------------
INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `preferred_language`) VALUES
(1, 'CineMatch Demo', 'demo@cinematch.ai', 'pbkdf2_sha256$200000$Y2luZW1hdGNoX2RlbW9fMQ==$Wqo/TlWDLTbXgsmUWRAQ0CwdyA4ENZSqum/419V95M0=', 'en');

SET FOREIGN_KEY_CHECKS = 1;
