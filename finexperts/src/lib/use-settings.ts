import { useEffect, useState } from "react";

const API_BASE: string = (import.meta as any).env?.VITE_API_BASE_URL ?? "";
const CACHE_KEY = "finexperts_site_settings_v1";

export type SiteSettings = {
  // Identity
  company_name?: string | null;
  company_tagline?: string | null;
  // SEO
  seo_title?: string | null;
  seo_description?: string | null;
  seo_keywords?: string | null;
  // Hero
  hero_slogan?: string | null;
  hero_subtitle?: string | null;
  hero_cta_primary?: string | null;
  hero_cta_secondary?: string | null;
  // Announcement
  announcement_active?: boolean;
  announcement_text?: string | null;
  announcement_color?: string | null;
  // Promo banner
  promo_banner_active?: boolean;
  promo_banner_text?: string | null;
  promo_banner_link?: string | null;
  // About
  about_intro?: string | null;
  about_mission?: string | null;
  // Ghiduri
  guides_intro?: string | null;
  // Testimonials section
  testimonials_title?: string | null;
  testimonials_subtitle?: string | null;
  google_reviews_enabled?: boolean;
  // Contact
  contact_phone?: string | null;
  contact_email?: string | null;
  contact_address?: string | null;
  office_hours?: string | null;
  contact_cta_title?: string | null;
  contact_cta_text?: string | null;
  // Social
  social_facebook?: string | null;
  social_instagram?: string | null;
  social_tiktok?: string | null;
  social_linkedin?: string | null;
  // Footer
  footer_note?: string | null;
  footer_copyright?: string | null;
  footer_legal_link?: string | null;
  footer_anpc_link?: string | null;
  footer_sol_link?: string | null;
  // System
  ircc_value?: string | null;
  allow_new_registrations?: boolean;
  maintenance_mode?: boolean;
  // Analytics
  analytics_ga4_id?: string | null;
  analytics_facebook_pixel?: string | null;
};

let cached: SiteSettings | null = null;
let pending: Promise<SiteSettings> | null = null;

function readCache(): SiteSettings | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { ts, data } = JSON.parse(raw);
    if (Date.now() - ts > 5 * 60 * 1000) return null;
    return data;
  } catch { return null; }
}

function fetchSettings(): Promise<SiteSettings> {
  if (pending) return pending;
  pending = fetch(`${API_BASE}/api/settings`)
    .then((r) => (r.ok ? r.json() : {}))
    .then((d) => {
      cached = d || {};
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: cached })); } catch { /* */ }
      return cached as SiteSettings;
    })
    .catch(() => ({}))
    .finally(() => { pending = null; });
  return pending;
}

export function useSiteSettings(): SiteSettings {
  const [s, setS] = useState<SiteSettings>(() => cached || readCache() || {});
  useEffect(() => {
    fetchSettings().then((d) => setS(d));
  }, []);
  return s;
}

/** Helper: return value if non-empty, else fallback */
export function v(value: any, fallback: string): string {
  if (value === undefined || value === null) return fallback;
  const s = String(value).trim();
  return s === "" ? fallback : s;
}
