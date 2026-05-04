CREATE DATABASE IF NOT EXISTS crm_hcp;
USE crm_hcp;

CREATE TABLE IF NOT EXISTS hcps (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  specialty VARCHAR(100),
  hospital VARCHAR(150),
  email VARCHAR(100),
  phone VARCHAR(20),
  territory VARCHAR(50),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS interactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  hcp_id INT NOT NULL,
  interaction_type VARCHAR(30) DEFAULT 'visit',
  status VARCHAR(20) DEFAULT 'draft',
  date DATETIME DEFAULT CURRENT_TIMESTAMP,
  duration_minutes INT,
  products_discussed TEXT,
  key_topics TEXT,
  sentiment VARCHAR(20),
  summary TEXT,
  next_steps TEXT,
  follow_up_date DATETIME,
  rep_name VARCHAR(100),
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (hcp_id) REFERENCES hcps(id) ON DELETE CASCADE
);