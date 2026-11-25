CREATE TABLE IF NOT EXISTS cms_staff (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(254) COLLATE utf8mb4_0900_as_ci NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  auth_version INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS cms_staff_brands (
  staff_id BIGINT UNSIGNED NOT NULL,
  brand ENUM('ceosuite','workwise') NOT NULL,
  PRIMARY KEY (staff_id,brand),
  FOREIGN KEY (staff_id) REFERENCES cms_staff(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cms_sessions (
  id VARCHAR(128) CHARACTER SET ascii NOT NULL PRIMARY KEY,
  data JSON NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  INDEX (expires_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cms_drafts (
  brand ENUM('ceosuite','workwise') NOT NULL PRIMARY KEY,
  content JSON NOT NULL,
  version BIGINT UNSIGNED NOT NULL DEFAULT 0,
  updated_by BIGINT UNSIGNED,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (updated_by) REFERENCES cms_staff(id)
) ENGINE=InnoDB;

INSERT IGNORE INTO cms_drafts (brand,content) VALUES
('ceosuite',JSON_OBJECT('pages',JSON_OBJECT(),'offices',JSON_OBJECT(),'markets',JSON_OBJECT(),'media',JSON_OBJECT(),'contact',JSON_OBJECT())),
('workwise',JSON_OBJECT('pages',JSON_OBJECT(),'offices',JSON_OBJECT(),'markets',JSON_OBJECT(),'media',JSON_OBJECT(),'contact',JSON_OBJECT()));

CREATE TABLE IF NOT EXISTS cms_revisions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  release_id CHAR(36) CHARACTER SET ascii NOT NULL UNIQUE,
  brand ENUM('ceosuite','workwise') NOT NULL,
  content JSON NOT NULL,
  actor_id BIGINT UNSIGNED NOT NULL,
  restored_from BIGINT UNSIGNED,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (brand,id),
  FOREIGN KEY (actor_id) REFERENCES cms_staff(id),
  FOREIGN KEY (restored_from) REFERENCES cms_revisions(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cms_publication (
  id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  revision_id BIGINT UNSIGNED,
  observed_revision_id BIGINT UNSIGNED,
  FOREIGN KEY (revision_id) REFERENCES cms_revisions(id),
  FOREIGN KEY (observed_revision_id) REFERENCES cms_revisions(id),
  CHECK (id=1)
) ENGINE=InnoDB;

INSERT IGNORE INTO cms_publication (id) VALUES (1);

CREATE TABLE IF NOT EXISTS cms_deploys (
  revision_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  state ENUM('saved','requesting','waiting','failed') NOT NULL DEFAULT 'saved',
  attempts INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  FOREIGN KEY (revision_id) REFERENCES cms_revisions(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cms_media (
  object_key VARCHAR(100) CHARACTER SET ascii NOT NULL PRIMARY KEY,
  brand ENUM('ceosuite','workwise') NOT NULL,
  content_type ENUM('image/jpeg','image/png','image/webp') NOT NULL,
  byte_count INT UNSIGNED NOT NULL,
  sha256 CHAR(64) CHARACTER SET ascii NOT NULL,
  uploaded_by BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (brand,created_at),
  FOREIGN KEY (uploaded_by) REFERENCES cms_staff(id)
) ENGINE=InnoDB;
