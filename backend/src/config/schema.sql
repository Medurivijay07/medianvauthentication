CREATE TABLE IF NOT EXISTS users (
  username       VARCHAR(50)  NOT NULL,
  email          VARCHAR(100) NOT NULL,
  contact_no     VARCHAR(20)  NOT NULL,
  password       TEXT         NOT NULL,
  failed_attempts INT         DEFAULT 0,
  created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (contact_no, email)
);
