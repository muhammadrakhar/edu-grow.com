-- EduGrow MySQL / MariaDB Database Schema
CREATE DATABASE IF NOT EXISTS `edugrow_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `edugrow_db`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(64) PRIMARY KEY,
  `username` VARCHAR(64) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `age` ENUM('4-5', '6-7', '8-9') NOT NULL DEFAULT '6-7',
  `avatar` VARCHAR(64) NOT NULL DEFAULT 'zidan',
  `parent_name` VARCHAR(120) DEFAULT NULL,
  `iqro_level` INT NOT NULL DEFAULT 1,
  `source` VARCHAR(32) NOT NULL DEFAULT 'database',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_active` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admins` (
  `id` VARCHAR(64) PRIMARY KEY,
  `email` VARCHAR(140) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `role_title` VARCHAR(120) NOT NULL DEFAULT 'Kepala Kurikulum & Admin',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `platforms` (
  `id` VARCHAR(64) PRIMARY KEY,
  `name` VARCHAR(140) NOT NULL,
  `url` VARCHAR(500) NOT NULL,
  `note` VARCHAR(500) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `modules` (
  `id` VARCHAR(64) PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `category` ENUM('calistung', 'shalat', 'ngaji', 'tahsin', 'umum') NOT NULL DEFAULT 'umum',
  `ages_json` TEXT NOT NULL,
  `summary` TEXT NOT NULL,
  `internal_path` VARCHAR(160) DEFAULT NULL,
  `platform_id` VARCHAR(64) DEFAULT NULL,
  `materials_json` LONGTEXT NOT NULL,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `raports` (
  `id` VARCHAR(64) PRIMARY KEY,
  `profile_id` VARCHAR(64) NOT NULL,
  `student_name` VARCHAR(120) DEFAULT NULL,
  `area` ENUM('calistung', 'shalat', 'ngaji') NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `score` INT NOT NULL DEFAULT 0,
  `stars` INT NOT NULL DEFAULT 1,
  `duration_sec` INT NOT NULL DEFAULT 0,
  `badge` VARCHAR(140) DEFAULT NULL,
  `details_json` LONGTEXT NOT NULL,
  `snapshots_json` LONGTEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_raports_profile` (`profile_id`),
  INDEX `idx_raports_area` (`area`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `settings` (
  `setting_key` VARCHAR(64) PRIMARY KEY,
  `setting_value` TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Default Admin & Siswa Accounts (idempotent)
INSERT IGNORE INTO `admins` (`id`, `email`, `password`, `name`, `role_title`, `created_at`) VALUES
('adm-main', 'admin@edugrow.id', 'admin123', 'Anindita Cahyani, S.Pd.', 'Kepala Kurikulum & Admin', NOW());

INSERT IGNORE INTO `users` (`id`, `username`, `password`, `name`, `age`, `avatar`, `parent_name`, `iqro_level`, `source`, `created_at`, `last_active`) VALUES
('u-aisyah', 'aisyah', '1234', 'Aisyah Putri', '6-7', 'aisyah', 'Bunda Rina', 2, 'database', '2026-12-01 08:00:00', NOW()),
('u-rafa', 'rafa', '1234', 'Rafa Alfarizi', '4-5', 'zidan', 'Ayah Budi', 1, 'database', '2026-12-02 08:00:00', NOW());

INSERT IGNORE INTO `platforms` (`id`, `name`, `url`, `note`) VALUES
('tahsin', 'Edugrow Tahsin Kids', 'https://edu-grow.com/tahsin-kids/', 'Latihan tahsin Juz 30 di platform lama.'),
('artikel', 'Artikel Edugrow', 'https://edu-grow.com/category/artikel/', 'Bacaan untuk orang tua dan guru.');

INSERT IGNORE INTO `modules` (`id`, `title`, `category`, `ages_json`, `summary`, `internal_path`, `platform_id`, `materials_json`, `published`, `updated_at`) VALUES
('m-calistung', 'Petualangan Calistung', 'calistung', '["4-5","6-7","8-9"]', 'Membaca, menulis, dan berhitung dengan suara, ketikan, atau coretan sendiri.', '/calistung', NULL, '[]', 1, NOW()),
('m-shalat', 'Mengenal Ibadah Salat: Takbir sampai Salam', 'shalat', '["4-5","6-7","8-9"]', 'Ikuti gerakan dan bacaan salat secara berurutan bersama Kak Zidan & Kak Aisyah.', '/salat', NULL, '[]', 1, NOW()),
('m-ngaji', 'Ngaji Kids: Lentera Iqro', 'ngaji', '["4-5","6-7","8-9"]', 'Nyalakan lentera huruf hijaiyah, jilid demi jilid.', '/ngaji', NULL, '[]', 1, NOW()),
('m-tahsin', 'Tahsin Kids (Juz 30)', 'tahsin', '["8-9"]', 'Memperbaiki bacaan surat pendek. Dibuka di platform Edugrow Tahsin.', NULL, 'tahsin', '[]', 1, NOW());

INSERT IGNORE INTO `settings` (`setting_key`, `setting_value`) VALUES
('phone', '(+62) 856-5890-9808'),
('address', 'Kota Metro, Lampung'),
('teacher', 'Anindita Cahyani, S.Pd.');

INSERT IGNORE INTO `raports` (`id`, `profile_id`, `student_name`, `area`, `title`, `score`, `stars`, `duration_sec`, `badge`, `details_json`, `created_at`) VALUES
('rp-seed-1', 'u-aisyah', 'Aisyah Putri', 'shalat', 'Salat Subuh (2 Rakaat)', 95, 3, 145, 'Sahabat Salat Subuh', '[{"label":"Alur Gerakan","value":"17/17 tuntas berurutan (Niat → Salam)"},{"label":"Praktek Kamera / Foto","value":"94% (2 potret)"}]', NOW()),
('rp-seed-2', 'u-aisyah', 'Aisyah Putri', 'calistung', 'Calistung Baca', 92, 3, 95, 'Pembaca Cilik', '[{"label":"Soal","value":"5"},{"label":"Benar Percobaan Pertama","value":"4"}]', NOW()),
('rp-seed-3', 'u-rafa', 'Rafa Alfarizi', 'ngaji', 'Ngaji Kids — Tahap 1 · Langkah Pertama Fathah', 90, 3, 110, 'Lentera Fathah', '[{"label":"Lentera Dinyalakan","value":"8/8 huruf/kata"},{"label":"Tangkap Bunyi","value":"4/4 tepat"}]', NOW());
