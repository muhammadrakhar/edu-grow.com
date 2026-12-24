-- ============================================================================
-- EduGrow Extension Schema: AI Camera Motion Scoring, Recitation Audio Logs,
-- 3-Section Curriculum Progress (RPP/Materi/Latihan), and Tahsin History.
-- Kompatibel dengan MySQL 8+ / MariaDB 10.6+ (dan mudah diadaptasi ke PostgreSQL).
-- ============================================================================

USE `edugrow_db`;

-- 1. Profil konfigurasi parameter kamera AI (bisa per perangkat / per kelas / global)
CREATE TABLE IF NOT EXISTS `ai_camera_profiles` (
  `id`                    VARCHAR(36) PRIMARY KEY,
  `scope_type`            ENUM('global', 'class', 'student') NOT NULL DEFAULT 'global',
  `scope_id`              VARCHAR(36) DEFAULT NULL,
  `preset`                VARCHAR(24) NOT NULL DEFAULT 'seimbang',
  `confidence_threshold`  DECIMAL(4,2) NOT NULL DEFAULT 0.72,
  `visibility_threshold`  DECIMAL(4,2) NOT NULL DEFAULT 0.38,
  `smoothing_window`      TINYINT NOT NULL DEFAULT 4,
  `angle_tolerance_deg`   SMALLINT NOT NULL DEFAULT 18,
  `hold_duration_ms`      INT NOT NULL DEFAULT 1100,
  `fps_cap`               TINYINT NOT NULL DEFAULT 5,
  `min_brightness`        SMALLINT NOT NULL DEFAULT 32,
  `max_brightness`        SMALLINT NOT NULL DEFAULT 235,
  `updated_at`            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Ringkasan sesi penilaian gerakan AI (Salat Kids & latihan kamera)
CREATE TABLE IF NOT EXISTS `motion_scoring_sessions` (
  `id`                VARCHAR(36) PRIMARY KEY,
  `student_id`        VARCHAR(36) NOT NULL,
  `class_id`          VARCHAR(36) DEFAULT NULL,
  `feature_code`      VARCHAR(30) NOT NULL DEFAULT 'salat_kids',
  `activity_title`    VARCHAR(160) NOT NULL,
  `total_steps`       SMALLINT NOT NULL DEFAULT 0,
  `pass_count`        SMALLINT NOT NULL DEFAULT 0,
  `retry_count`       SMALLINT NOT NULL DEFAULT 0,
  `miss_count`        SMALLINT NOT NULL DEFAULT 0,
  `motion_score`      SMALLINT NOT NULL DEFAULT 0,
  `recitation_score`  SMALLINT DEFAULT NULL,
  `combined_score`    SMALLINT NOT NULL DEFAULT 0,
  `config_json`       JSON NOT NULL,
  `steps_json`        JSON NOT NULL,
  `created_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_motion_student` (`student_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Log evaluasi bacaan audio / mikrofon (Salat Kids & Tahsin)
CREATE TABLE IF NOT EXISTS `recitation_audio_logs` (
  `id`                VARCHAR(36) PRIMARY KEY,
  `student_id`        VARCHAR(36) NOT NULL,
  `feature_code`      VARCHAR(30) NOT NULL, -- 'salat_kids' | 'tahsin' | 'ngaji_kids'
  `step_key`          VARCHAR(80) NOT NULL,
  `step_label`        VARCHAR(160) NOT NULL,
  `expected_arabic`   TEXT NOT NULL,
  `expected_latin`    TEXT NOT NULL,
  `transcript`        TEXT DEFAULT NULL,
  `match_status`      ENUM('match', 'partial', 'retry', 'manual_pass') NOT NULL,
  `fluency_label`     ENUM('lancar', 'cukup', 'perlu_latihan') NOT NULL,
  `score`             SMALLINT NOT NULL DEFAULT 0,
  `duration_ms`       INT NOT NULL DEFAULT 0,
  `evaluation_source` VARCHAR(32) NOT NULL DEFAULT 'web-speech', -- 'web-speech' | 'external-asr' | 'manual-teacher' | 'local-recorder'
  `audio_storage_url` VARCHAR(255) DEFAULT NULL,
  `feedback`          TEXT,
  `created_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_recitation_student_feature` (`student_id`, `feature_code`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Progres 3 bagian standar (RPP/Modul, Materi, Latihan) per fitur & per siswa
CREATE TABLE IF NOT EXISTS `curriculum_section_progress` (
  `id`               VARCHAR(36) PRIMARY KEY,
  `student_id`       VARCHAR(36) NOT NULL,
  `feature_id`       ENUM('salat', 'tahsin', 'calistung', 'ngaji', 'modul') NOT NULL,
  `rpp_done`         TINYINT(1) NOT NULL DEFAULT 0,
  `materi_done`      TINYINT(1) NOT NULL DEFAULT 0,
  `latihan_done`     TINYINT(1) NOT NULL DEFAULT 0,
  `completion_pct`   TINYINT NOT NULL DEFAULT 0,
  `updated_at`       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_curriculum_student_feature` (`student_id`, `feature_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Riwayat latihan Tahsin (Makhraj, Sifat Huruf, Mad/Ghunnah)
CREATE TABLE IF NOT EXISTS `tahsin_practice_logs` (
  `id`                VARCHAR(36) PRIMARY KEY,
  `student_id`        VARCHAR(36) NOT NULL,
  `lesson_id`         VARCHAR(48) NOT NULL,
  `lesson_title`      VARCHAR(140) NOT NULL,
  `category`          VARCHAR(32) NOT NULL, -- 'makhraj' | 'sifat' | 'mad_ghunnah'
  `items_completed`   SMALLINT NOT NULL DEFAULT 0,
  `items_total`       SMALLINT NOT NULL DEFAULT 0,
  `average_score`     SMALLINT NOT NULL DEFAULT 0,
  `stars`             TINYINT NOT NULL DEFAULT 1,
  `details_json`      JSON NOT NULL,
  `created_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_tahsin_student` (`student_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
