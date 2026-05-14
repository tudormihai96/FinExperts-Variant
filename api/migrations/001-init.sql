-- FinExperts Database Schema v1
-- PostgreSQL (Hostico-compatible — no extensions required)

-- 1. users
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('super_admin', 'broker', 'client')),
  broker_id VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- 2. password_resets
CREATE TABLE IF NOT EXISTS password_resets (
  token VARCHAR(200) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- 3. applications
CREATE TABLE IF NOT EXISTS applications (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  type VARCHAR(20) NOT NULL CHECK (type IN ('personal', 'ipotecar', 'refinantare')),
  amount BIGINT NOT NULL,
  bank VARCHAR(255),
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'in_review', 'approved', 'rejected', 'contacted', 'closed')),
  message TEXT,
  broker_id VARCHAR(100),
  date VARCHAR(50) NOT NULL,
  notes JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- 4. insurance_requests
CREATE TABLE IF NOT EXISTS insurance_requests (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  type VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'contacted', 'closed')),
  date VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- 5. insurance_offers
CREATE TABLE IF NOT EXISTS insurance_offers (
  id VARCHAR(50) PRIMARY KEY,
  tag VARCHAR(50) NOT NULL,
  tag_color VARCHAR(50) NOT NULL,
  price_from INTEGER NOT NULL,
  price_note VARCHAR(50) NOT NULL,
  highlight TEXT NOT NULL,
  benefits JSONB DEFAULT '[]'::jsonb,
  providers JSONB DEFAULT '[]'::jsonb
);

-- 6. banks
CREATE TABLE IF NOT EXISTS banks (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  logo VARCHAR(500),
  color VARCHAR(20),
  initials VARCHAR(10),
  rate_personal NUMERIC(5,2) NOT NULL,
  rate_ipotecar NUMERIC(5,2) NOT NULL,
  dae_personal NUMERIC(5,2),
  dae_ipotecar NUMERIC(5,2),
  rating NUMERIC(3,1) NOT NULL,
  badge VARCHAR(100),
  badge_color VARCHAR(50)
);

-- 7. guides
CREATE TABLE IF NOT EXISTS guides (
  slug VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  excerpt TEXT NOT NULL,
  read_time VARCHAR(20) NOT NULL,
  image VARCHAR(500) NOT NULL,
  date VARCHAR(50) NOT NULL
);

-- 8. site_settings
CREATE TABLE IF NOT EXISTS site_settings (
  id VARCHAR(50) PRIMARY KEY DEFAULT 'main',
  ircc_value VARCHAR(20) NOT NULL DEFAULT '5.58%',
  announcement_active BOOLEAN NOT NULL DEFAULT false,
  announcement_text TEXT,
  announcement_color VARCHAR(20) NOT NULL DEFAULT 'gold',
  maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  allow_new_registrations BOOLEAN NOT NULL DEFAULT true,
  footer_note TEXT,
  contact_phone VARCHAR(50),
  contact_email VARCHAR(255),
  contact_address TEXT,
  office_hours VARCHAR(100),
  social_facebook VARCHAR(500),
  social_instagram VARCHAR(500),
  social_tiktok VARCHAR(500),
  social_linkedin VARCHAR(500)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_password_resets_user ON password_resets(user_id);
CREATE INDEX IF NOT EXISTS idx_password_resets_expires ON password_resets(expires_at);
CREATE INDEX IF NOT EXISTS idx_applications_email ON applications(email);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_type ON applications(type);
CREATE INDEX IF NOT EXISTS idx_applications_broker_id ON applications(broker_id);
CREATE INDEX IF NOT EXISTS idx_insurance_requests_email ON insurance_requests(email);
CREATE INDEX IF NOT EXISTS idx_banks_rating ON banks(rating);
