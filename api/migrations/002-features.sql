-- Schema upgrade v2 (additive only — safe to run on existing DB)

-- 1. banks: add active/featured flags
ALTER TABLE banks ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE banks ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE banks ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0;

-- 2. testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  role VARCHAR(120),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text TEXT NOT NULL,
  avatar_url VARCHAR(500),
  source VARCHAR(20) NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','google')),
  is_published BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_testimonials_published ON testimonials(is_published);

-- 3. site_settings: expand with SEO, social, promo, google reviews
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS seo_title VARCHAR(200);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS seo_description TEXT;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS seo_keywords VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS hero_slogan VARCHAR(255);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS hero_subtitle TEXT;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS promo_banner_active BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS promo_banner_text TEXT;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS promo_banner_link VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS google_places_api_key VARCHAR(255);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS google_place_id VARCHAR(255);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS google_reviews_enabled BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS testimonials_title VARCHAR(200) DEFAULT 'Ce spun clienții noștri';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS testimonials_subtitle TEXT;
