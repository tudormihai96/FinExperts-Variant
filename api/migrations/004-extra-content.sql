-- v4: extended editable site content for admin
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS company_name VARCHAR(150);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS company_tagline VARCHAR(255);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS hero_cta_primary VARCHAR(100);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS hero_cta_secondary VARCHAR(100);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS about_intro TEXT;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS about_mission TEXT;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS guides_intro TEXT;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS contact_cta_title VARCHAR(255);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS contact_cta_text TEXT;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS footer_copyright VARCHAR(255);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS footer_legal_link VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS footer_anpc_link VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS footer_sol_link VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS analytics_ga4_id VARCHAR(50);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS analytics_facebook_pixel VARCHAR(50);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS chat_widget_script TEXT;
