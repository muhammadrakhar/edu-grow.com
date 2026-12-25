-- ============================================================================
-- EduGrow Real Database Schema & Seed (MySQL / MariaDB — edugrow_db)
-- SD Al Azhar 1 Bandar Lampung · Kelas 3 Abdullah · Tahun Ajaran 2026/2027
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `edugrow_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `edugrow_db`;

CREATE TABLE IF NOT EXISTS `classrooms` (
  `id`            VARCHAR(36) PRIMARY KEY,
  `code`          VARCHAR(20) NOT NULL UNIQUE,
  `name`          VARCHAR(80) NOT NULL,
  `grade_level`   VARCHAR(40) NOT NULL DEFAULT 'SD Kelas 3',
  `academic_year` VARCHAR(20) NOT NULL DEFAULT '2026/2027',
  `created_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `subjects` (
  `id`            VARCHAR(36) PRIMARY KEY,
  `code`          VARCHAR(30) NOT NULL UNIQUE,
  `name`          VARCHAR(80) NOT NULL,
  `module_area`   VARCHAR(30) NOT NULL,
  `display_order` INT NOT NULL DEFAULT 1,
  `accent_color`  VARCHAR(20) NOT NULL DEFAULT '#0F766E',
  `bg_color`      VARCHAR(20) NOT NULL DEFAULT '#CCFBF1',
  `is_active`     TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `students` (
  `id`              VARCHAR(36) PRIMARY KEY,
  `nis`             VARCHAR(32) NOT NULL UNIQUE,
  `nisn`            VARCHAR(32) DEFAULT NULL,
  `username`        VARCHAR(80) NOT NULL,
  `full_name`       VARCHAR(120) NOT NULL,
  `gender`          VARCHAR(4) NOT NULL DEFAULT 'L',
  `birth_place`     VARCHAR(80) DEFAULT NULL,
  `birth_date`      DATE NOT NULL,
  `birth_date_hash` VARCHAR(255) NOT NULL DEFAULT '',
  `address`         VARCHAR(255) DEFAULT NULL,
  `parent_name`     VARCHAR(120) DEFAULT NULL,
  `parent_phone`    VARCHAR(40) DEFAULT NULL,
  `class_id`        VARCHAR(36) NOT NULL,
  `age_group`       VARCHAR(10) NOT NULL DEFAULT '8-9',
  `avatar`          VARCHAR(40) NOT NULL DEFAULT 'zidan',
  `iqro_level`      INT NOT NULL DEFAULT 1,
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_active`     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_students_fullname` (`full_name`),
  INDEX `idx_students_class_id` (`class_id`),
  CONSTRAINT `fk_students_class` FOREIGN KEY (`class_id`) REFERENCES `classrooms`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `teachers` (
  `id`                VARCHAR(36) PRIMARY KEY,
  `nip`               VARCHAR(40) DEFAULT NULL,
  `username`          VARCHAR(60) NOT NULL UNIQUE,
  `email`             VARCHAR(120) NOT NULL UNIQUE,
  `password_hash`     VARCHAR(255) NOT NULL,
  `full_name`         VARCHAR(120) NOT NULL,
  `scope`             VARCHAR(20) NOT NULL,
  `scope_label`       VARCHAR(120) NOT NULL DEFAULT '',
  `homeroom_class_id` VARCHAR(36) DEFAULT NULL,
  `assigned_classes`  TEXT NOT NULL,
  `subject_ids`       TEXT NOT NULL,
  `avatar`            VARCHAR(40) NOT NULL DEFAULT 'aisyah',
  `created_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `admins` (
  `id`            VARCHAR(36) PRIMARY KEY,
  `code`          VARCHAR(30) NOT NULL UNIQUE,
  `email`         VARCHAR(120) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name`     VARCHAR(120) NOT NULL,
  `role_title`    VARCHAR(100) NOT NULL,
  `admin_tier`    VARCHAR(30) NOT NULL DEFAULT 'super_admin',
  `badge_label`   VARCHAR(80) NOT NULL DEFAULT 'Admin Utama',
  `created_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `grades` (
  `id`              VARCHAR(36) PRIMARY KEY,
  `student_id`      VARCHAR(36) NOT NULL,
  `class_id`        VARCHAR(36) NOT NULL,
  `subject_id`      VARCHAR(36) NOT NULL,
  `semester`        VARCHAR(20) NOT NULL DEFAULT '2026-Ganjil',
  `score`           SMALLINT NOT NULL,
  `predicate`       VARCHAR(2) NOT NULL,
  `teacher_note`    TEXT,
  `updated_by`      VARCHAR(36) NOT NULL,
  `updated_by_name` VARCHAR(120) NOT NULL,
  `updated_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_grades_student_subject_sem` (`student_id`, `subject_id`, `semester`),
  INDEX `idx_grades_class_subject` (`class_id`, `subject_id`),
  CONSTRAINT `fk_grades_student` FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `platforms` (
  `id`   VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `url`  VARCHAR(255) NOT NULL,
  `note` VARCHAR(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `modules` (
  `id`             VARCHAR(36) PRIMARY KEY,
  `title`          VARCHAR(160) NOT NULL,
  `category`       VARCHAR(30) NOT NULL DEFAULT 'umum',
  `ages_json`      TEXT NOT NULL,
  `summary`        TEXT NOT NULL,
  `internal_path`  VARCHAR(120) DEFAULT NULL,
  `platform_id`    VARCHAR(36) DEFAULT NULL,
  `materials_json` TEXT NOT NULL,
  `published`      TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at`     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `raports` (
  `id`             VARCHAR(36) PRIMARY KEY,
  `profile_id`     VARCHAR(36) NOT NULL,
  `student_name`   VARCHAR(120) DEFAULT NULL,
  `area`           VARCHAR(30) NOT NULL,
  `title`          VARCHAR(160) NOT NULL,
  `score`          INT NOT NULL DEFAULT 0,
  `stars`          INT NOT NULL DEFAULT 1,
  `duration_sec`   INT NOT NULL DEFAULT 0,
  `badge`          VARCHAR(80) DEFAULT NULL,
  `details_json`   TEXT NOT NULL,
  `snapshots_json` LONGTEXT DEFAULT NULL,
  `created_at`     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `settings` (
  `setting_key`   VARCHAR(60) PRIMARY KEY,
  `setting_value` TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- REAL SEED DATA — SD AL AZHAR 1 BANDAR LAMPUNG (KELAS 3 ABDULLAH)
-- ============================================================================

INSERT IGNORE INTO `classrooms` (`id`, `code`, `name`, `grade_level`, `academic_year`) VALUES
('cls-3-abdullah', 'Kelas 3', 'Kelas 3 Abdullah', 'SD Kelas 3', '2026/2027');

INSERT IGNORE INTO `subjects` (`id`, `code`, `name`, `module_area`, `display_order`, `accent_color`, `bg_color`, `is_active`) VALUES
('sub-salat',     'salat_kids', 'Salat Kids',        'shalat',    1, '#0F766E', '#CCFBF1', 1),
('sub-calistung', 'calistung',  'Calistung',         'calistung', 2, '#15803D', '#DCFCE7', 1),
('sub-ngaji',     'ngaji_kids', 'Ngaji Kids (Iqro)', 'ngaji',     3, '#6D28D9', '#EDE9FE', 1),
('sub-tahsin',    'tahsin',     'Tahsin Juz 30',     'tahsin',    4, '#B45309', '#FEF3C7', 1);

INSERT IGNORE INTO `admins` (`id`, `code`, `email`, `password_hash`, `full_name`, `role_title`, `admin_tier`, `badge_label`) VALUES
('adm-1', 'admin', 'admin@edugrow.id', 'admin123', 'Anindita Cahyani, S.Pd.', 'Admin & Pengelola EduGrow', 'super_admin', 'Admin Utama');

INSERT IGNORE INTO `teachers` (`id`, `nip`, `username`, `email`, `password_hash`, `full_name`, `scope`, `scope_label`, `homeroom_class_id`, `assigned_classes`, `subject_ids`, `avatar`) VALUES
('t-wali-3',       '198302102006071155', 'srirahayu', 'srirahayu@alazhar1.sch.id', 'guru123', 'SRI RAHAYU, S.Pd', 'wali_kelas', 'Wali Kelas 3 Abdullah', 'cls-3-abdullah', '["cls-3-abdullah"]', '["sub-salat","sub-calistung","sub-ngaji","sub-tahsin"]', 'aisyah'),
('t-mapel-zainal', '198505122010011002', 'pakzainal', 'zainal@alazhar1.sch.id',    'guru123', 'PAK ZAINAL',       'guru_mapel', 'Guru Mapel · Kelas 3',  NULL,             '["cls-3-abdullah"]', '["sub-salat","sub-ngaji","sub-calistung","sub-tahsin"]', 'zidan');

INSERT IGNORE INTO `students` (`id`, `nis`, `nisn`, `username`, `full_name`, `gender`, `birth_place`, `birth_date`, `address`, `parent_name`, `parent_phone`, `class_id`, `age_group`, `avatar`) VALUES
('s-9664', '9664', '3178060912', 'ahmadkaivankareem',             'Ahmad Kaivan Kareem',             'L', 'Bandar Lampung', '2017-10-24', 'Jalan Sri Kresna No.3 Sawah Brekes Tanjung Karang Timur',       'Tommy Anggoro',                   '082179839998',  'cls-3-abdullah', '8-9', 'zidan'),
('s-9638', '9638', '3185741650', 'assyifazainaalmahyra',          'Assyifa Zaina Almahyra',          'P', 'Bandar Lampung', '2018-04-12', 'Jln Perum Griya Anugrah Permai',                                'Areisa Bidripa',                  '085279362111',  'cls-3-abdullah', '8-9', 'aisyah'),
('s-9639', '9639', '3188519371', 'azkazafirakhairunnisa',         'Azka Zafira Khairunnisa',         'P', 'Bandar Lampung', '2018-05-07', 'Jln Urip Sumoharjo Gunung Sulah',                               'Agus Rojulih',                    '081274865719',  'cls-3-abdullah', '8-9', 'aisyah'),
('s-9641', '9641', '3176728901', 'devandramelvianowahyudi',       'Devandra Melviano Wahyudi',       'L', 'Bandar Lampung', '2017-12-26', 'Jln Pangeran Tirtayasa Perum Bukit Mas Sukabumi',               'Peni Wahyudi',                    '0812-7872-3342','cls-3-abdullah', '8-9', 'zidan'),
('s-9694', '9694', '3172435454', 'fatihzulfadliriyantoro',        'Fatih Zulfadli Riyantoro',        'L', 'Bandar Lampung', '2017-11-19', 'Jl. Pajajaran No.11 Kel.Gunung Sulah Kec Wayhalim',             'Fresi Wantoro/Fitri Yani AM.Keb', '085377444500',  'cls-3-abdullah', '8-9', 'zidan'),
('s-9615', '9615', '3185915749', 'hanifzaidanahmad',              'Hanif Zaidan Ahmad',              'L', 'Karang Anyar',   '2018-09-26', 'Jln Dusun Palputih II Karang Anyar Jati Agung',                 'Edy Priyanto',                    '08982781188',   'cls-3-abdullah', '8-9', 'zidan'),
('s-9618', '9618', '3183018731', 'khanzarizaniamaliah',           'Khanza Rizani Amaliah',           'P', 'Bandar Lampung', '2018-08-19', 'Perum Sentral Sitara Blok P63 Krawang Sari Natar',              'Aprizal',                         '0895412080245', 'cls-3-abdullah', '8-9', 'aisyah'),
('s-9617', '9617', '3189156476', 'kinarahanadahayu',              'Kinara hana Dahayu',              'P', 'Bandar Lampung', '2018-08-06', 'Jln Perum Korpri Blok A4 NO.07 Sukarame',                       'Debby Kuncoro Wibowo,S.P',        '0857-6833-3143','cls-3-abdullah', '8-9', 'aisyah'),
('s-9646', '9646', '3171194178', 'michaadibahazqilla',            'Micha adibah azqilla',            'P', 'Bandar Lampung', '2017-07-25', 'Jln Bumi Teliyu 3 Blok D No 8 Kota Sepang Jaya Indah',          'Budi Utama Subing',               '0882-8622-2276','cls-3-abdullah', '8-9', 'aisyah'),
('s-9834', '9834', '3185389478', 'muhammaddaffafebrian',          'Muhammad Daffa Febrian',          'L', 'Bandar Lampung', '2018-02-02', 'Jln Bedugul Blok A No.1 Wayhalim Permai',                       'Agil Latunda',                    '082177376727',  'cls-3-abdullah', '8-9', 'zidan'),
('s-9647', '9647', '3187125444', 'muhammadfirdandiningrat',       'Muhammad Firdan Diningrat',       'L', 'Tegal',          '2018-05-04', 'Jln Moh Nur Sepang Jaya Kedaton',                               'Aan Sastradiningrat',             '0823-2206-6125','cls-3-abdullah', '8-9', 'zidan'),
('s-9626', '9626', '3177046233', 'muhammadhaikalfirdaus',         'Muhammad Haikal Firdaus',         'L', 'Bandar Lampung', '2017-12-09', 'Perum Griya Merapi Indah Karang Anyar',                         'Joni Efendi',                     '082289840036',  'cls-3-abdullah', '8-9', 'zidan'),
('s-9699', '9699', '3189029105', 'muhammadhamizanihzamahendra',   'Muhammad Hamizan Ihza Mahendra',  'L', 'Bandar Lampung', '2018-02-22', 'Jl. M.Yunis Ujung Gg. Bumi Agung',                              'Muhammad Suhendra,S H,M,H',       '0811-7900-889', 'cls-3-abdullah', '8-9', 'zidan'),
('s-9650', '9650', '3180056556', 'muhammadkhoirulumam',           'Muhammad Khoirul Umam',           'L', 'Bandar Lampung', '2018-04-14', 'Jalan Nangka No 58 Sepang Jaya Labuhan Ratu',                   'Gunadi',                          '085279709091',  'cls-3-abdullah', '8-9', 'zidan'),
('s-9627', '9627', '3170724216', 'nafisyakhanzashanum',           'Nafisya Khanza Shanum',           'P', 'Bandar Lampung', '2017-10-14', 'Jln Ryacudu Komplek Korpri Blok A6 No 16 Korpri Raya',          'Agus Setiawan',                   '0821-8683-1002','cls-3-abdullah', '8-9', 'aisyah'),
('s-9628', '9628', '3179756519', 'narendrafaeyzarahmat',          'Narendra Faeyza Rahmat',          'L', 'Bandar Lampung', '2017-10-19', 'Perum Korpri Blok C 15 No 9 Sukarame Bandar Lampung',           'Deru Eko Wibowo',                 '085279048180',  'cls-3-abdullah', '8-9', 'zidan'),
('s-9652', '9652', '3178618631', 'nayararajuahmad',               'Nayara Raju Ahmad',               'P', 'Bandar Lampung', '2017-04-26', 'Jln Soekarno Hatta Raja Basa',                                  'Ahmad Arrafiq',                   '087899865201',  'cls-3-abdullah', '8-9', 'aisyah'),
('s-9653', '9653', '3173594970', 'quinshahaneenakira',            'Quinsha Haneen Akira',            'P', 'Bandar Lampung', '2017-09-29', 'Jln Durian 1 No.109 Blok F Perum Pemda Lampung Jati Mulyo',     'Hendro Apriyanto',                '081250028484',  'cls-3-abdullah', '8-9', 'aisyah'),
('s-9654', '9654', '3181124808', 'salmaazzahra',                  'Salma azzahra',                   'P', 'Bandar Lampung', '2018-09-29', 'Jln Mabar Perumnas Wayhalim',                                   'Ega Budiman',                     '085896885872',  'cls-3-abdullah', '8-9', 'aisyah'),
('s-9676', '9676', '3186311982', 'shazfanahlahendrawan',          'Shazfa Nahla Hendrawan',          'P', 'Bandar Lampung', '2018-03-09', 'Jln Cengkeh Utara IV No 172 Perumnas Wayhalim',                 'Robby Hendrawan',                 '0812-7903-1771','cls-3-abdullah', '8-9', 'aisyah'),
('s-9632', '9632', '3175106465', 'syaffirashanumazzahra',         'Syaffira Shanum Azzahra',         'P', 'Bandar Lampung', '2017-09-13', 'Jln Krakatau II NO.255 LK VI Perumnas Wayhalim',                'Novalian Candra',                 '082280581780',  'cls-3-abdullah', '8-9', 'aisyah'),
('s-9656', '9656', '3177988409', 'syahdan',                       'Syahdan',                         'L', 'Jeddah',         '2017-05-07', 'Jln Pulau Kelagian Gg Perwira 1 No 44 Tanjung Baru Kedamaian',  'Hurairo',                         '081271863890',  'cls-3-abdullah', '8-9', 'zidan'),
('s-9678', '9678', '3180937468', 'teukushakeelelfiraasrafisqy',   'Teuku Shakeel El Firaas Rafisqy', 'L', 'Bandar Lampung', '2018-04-18', 'Jln Gg Dieng No Perumnas Wayhalim',                             'Mawardi',                         '0852-6983-3335','cls-3-abdullah', '8-9', 'zidan'),
('s-9679', '9679', NULL,         'triqiziataniakhourunisa',       'Triqizia Tania Khourunisa',       'P', 'Bandar Lampung', '2018-01-01', '',                                                              '',                                '',              'cls-3-abdullah', '8-9', 'aisyah'),
('s-9680', '9680', '3183428990', 'yahyaasysyafiarifin',           'Yahya Asy Syafi Arifin',          'L', 'Bandar Lampung', '2018-05-23', 'Jln Nusantara Labuhan Ratu',                                    'Johar Arifin',                    '085267301743',  'cls-3-abdullah', '8-9', 'zidan'),
('s-tester', '0000', NULL,       'tester',                        'TESTER',                          'L', 'Bandar Lampung', '2018-01-01', '',                                                              'Akun Uji Coba',                   '',              'cls-3-abdullah', '8-9', 'zidan');

INSERT IGNORE INTO `platforms` (`id`, `name`, `url`, `note`) VALUES
('tahsin', 'Edugrow Tahsin', 'https://edugrowth.site/', 'Platform pendamping tahsin & modul eksternal.');

INSERT IGNORE INTO `modules` (`id`, `title`, `category`, `ages_json`, `summary`, `internal_path`, `platform_id`, `materials_json`, `published`) VALUES
('m-shalat',    'Salat Kids: Gerakan & Bacaan', 'shalat',    '["4-5","6-7","8-9"]', 'Belajar gerakan salat berurutan dari niat hingga salam beserta doa & AI kamera.', '/salat',     NULL,     '[]', 1),
('m-calistung', 'Petualangan Calistung',        'calistung', '["4-5","6-7","8-9"]', 'Membaca, menulis, dan berhitung dengan suara, ketikan, atau coretan sendiri.',     '/calistung', NULL,     '[]', 1),
('m-ngaji',     'Ngaji Kids: Lentera Iqro',     'ngaji',     '["4-5","6-7","8-9"]', 'Nyalakan lentera huruf hijaiyah, jilid demi jilid.',                               '/ngaji',     NULL,     '[]', 1),
('m-tahsin',    'Tahsin Kids (Juz 30)',         'tahsin',    '["8-9"]',             'Memperbaiki bacaan surat pendek. Dibuka di platform Edugrow Tahsin.',              NULL,         'tahsin', '[]', 1);

INSERT INTO `settings` (`setting_key`, `setting_value`) VALUES
('teacher', 'Anindita Cahyani, S.Pd.'),
('address', 'Kota Metro, Lampung'),
('phone', '(+62) 856-5890-9808')
ON DUPLICATE KEY UPDATE `setting_value` = VALUES(`setting_value`);
