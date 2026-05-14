import { useEffect, useState } from "react";
import { authHeaders } from "@/lib/auth";
import { Globe, Save, Check, X, RefreshCw, Eye, EyeOff } from "lucide-react";

const API_BASE: string = (import.meta as any).env?.VITE_API_BASE_URL ?? "";

type Settings = Record<string, any>;

export default function SiteContentAdminTab() {
  const [s, setS] = useState<Settings>({});
  const [orig, setOrig] = useState<Settings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);

  const load = () => {
    setLoading(true); setError("");
    fetch(`${API_BASE}/api/admin/settings`, { headers: { ...authHeaders() } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.statusText)))
      .then((d) => { setS(d || {}); setOrig(d || {}); })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const change = (k: string, v: any) => setS((p) => ({ ...p, [k]: v }));
  const dirty = JSON.stringify(s) !== JSON.stringify(orig);

  const save = async () => {
    setSaving(true); setError("");
    try {
      // Build patch: only changed, non-id fields
      const patch: Settings = {};
      for (const k of Object.keys(s)) {
        if (k === "id") continue;
        if (s[k] !== orig[k]) patch[k] = s[k] === "" ? null : s[k];
      }
      const r = await fetch(`${API_BASE}/api/admin/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(patch),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error || `HTTP ${r.status}`);
      }
      const updated = await r.json();
      setS(updated); setOrig(updated);
      setSavedAt(Date.now());
      setTimeout(() => setSavedAt(null), 3000);
    } catch (e: any) { setError(e.message); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="text-center text-[#94A3B8] py-12">Se încarcă…</div>;

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2E2E] flex items-center gap-2">
            <Globe className="h-6 w-6" /> Conținut site
          </h1>
          <p className="text-sm text-[#64748B]">Setări generale: SEO, hero, contact, social, anunțuri, Google Reviews.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="flex items-center gap-2 text-sm text-[#64748B] hover:text-[#0B2E2E] px-3 py-2 rounded-lg hover:bg-white border border-transparent hover:border-[#E2E8F0]" data-testid="btn-reload-settings">
            <RefreshCw className="h-3.5 w-3.5" /> Reîncarcă
          </button>
          <button onClick={save} disabled={!dirty || saving} data-testid="btn-save-settings"
            className={`flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg transition-all ${dirty ? "bg-[#C49A20] text-[#0B2E2E] hover:bg-[#B08B1C]" : "bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed"}`}>
            <Save className="h-3.5 w-3.5" /> {saving ? "Se salvează…" : dirty ? "Salvează modificările" : "Salvat"}
          </button>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4" data-testid="settings-error">{error}</div>}
      {savedAt && <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3 mb-4" data-testid="settings-saved">Salvat cu succes.</div>}

      <div className="space-y-6">
        <Section title="Identitate companie" desc="Numele și sloganul brandului.">
          <Field label="Nume companie" value={s.company_name} onChange={(v) => change("company_name", v)} testid="company-name" />
          <Field label="Tagline (sub logo)" value={s.company_tagline} onChange={(v) => change("company_tagline", v)} testid="company-tagline" />
        </Section>

        <Section title="SEO" desc="Apar în Google și pe meta tag-uri.">
          <Field label="Titlu pagină (SEO title)" value={s.seo_title} onChange={(v) => change("seo_title", v)} testid="seo-title" />
          <TextArea label="Descriere meta (SEO description)" value={s.seo_description} onChange={(v) => change("seo_description", v)} rows={2} testid="seo-desc" />
          <Field label="Keywords (separate prin virgulă)" value={s.seo_keywords} onChange={(v) => change("seo_keywords", v)} testid="seo-keywords" />
        </Section>

        <Section title="Hero — pagina Acasă" desc="Titlul mare și CTA-urile de pe homepage.">
          <Field label="Slogan principal" value={s.hero_slogan} onChange={(v) => change("hero_slogan", v)} testid="hero-slogan" />
          <TextArea label="Subtitlu" value={s.hero_subtitle} onChange={(v) => change("hero_subtitle", v)} rows={2} testid="hero-subtitle" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Text buton principal (CTA 1)" value={s.hero_cta_primary} onChange={(v) => change("hero_cta_primary", v)} testid="hero-cta1" />
            <Field label="Text buton secundar (CTA 2)" value={s.hero_cta_secondary} onChange={(v) => change("hero_cta_secondary", v)} testid="hero-cta2" />
          </div>
        </Section>

        <Section title="Anunț bara de sus" desc="Afișează un mesaj scurt în partea de sus a site-ului.">
          <Toggle label="Anunț activ" checked={!!s.announcement_active} onChange={(v) => change("announcement_active", v)} testid="ann-active" />
          <Field label="Text anunț" value={s.announcement_text} onChange={(v) => change("announcement_text", v)} testid="ann-text" />
          <SelectField label="Culoare" value={s.announcement_color || "gold"} onChange={(v) => change("announcement_color", v)}
            options={[{ v: "gold", l: "Auriu" }, { v: "green", l: "Verde" }, { v: "red", l: "Roșu" }, { v: "blue", l: "Albastru" }]} testid="ann-color" />
        </Section>

        <Section title="Banner promo" desc="Banner promoțional cu link (ex: ofertă specială, campanie).">
          <Toggle label="Banner activ" checked={!!s.promo_banner_active} onChange={(v) => change("promo_banner_active", v)} testid="promo-active" />
          <Field label="Text banner" value={s.promo_banner_text} onChange={(v) => change("promo_banner_text", v)} testid="promo-text" />
          <Field label="Link destinație" value={s.promo_banner_link} onChange={(v) => change("promo_banner_link", v)} testid="promo-link" />
        </Section>

        <Section title="Pagina Despre noi" desc="Texte introductive afișate pe pagina /despre.">
          <TextArea label="Text introducere" value={s.about_intro} onChange={(v) => change("about_intro", v)} rows={4} testid="about-intro" />
          <TextArea label="Misiunea companiei" value={s.about_mission} onChange={(v) => change("about_mission", v)} rows={4} testid="about-mission" />
        </Section>

        <Section title="Pagina Ghiduri" desc="Text introductiv afișat pe pagina /ghiduri.">
          <TextArea label="Text introducere" value={s.guides_intro} onChange={(v) => change("guides_intro", v)} rows={3} testid="guides-intro" />
        </Section>

        <Section title="Testimoniale — secțiune homepage" desc="Titlul afișat deasupra cardurilor de testimoniale.">
          <Field label="Titlu secțiune" value={s.testimonials_title} onChange={(v) => change("testimonials_title", v)} testid="tst-title" />
          <TextArea label="Subtitlu" value={s.testimonials_subtitle} onChange={(v) => change("testimonials_subtitle", v)} rows={2} testid="tst-subtitle" />
        </Section>

        <Section title="Google Reviews (integrare opțională)" desc="Afișează review-urile Google din profilul tău de afaceri. Cheia se ia din Google Cloud Console → Places API.">
          <Toggle label="Activează Google Reviews" checked={!!s.google_reviews_enabled} onChange={(v) => change("google_reviews_enabled", v)} testid="g-enabled" />
          <div className="relative">
            <Field label="Google Places API Key" value={s.google_places_api_key} onChange={(v) => change("google_places_api_key", v)}
                   type={showApiKey ? "text" : "password"} testid="g-key" />
            <button type="button" onClick={() => setShowApiKey(!showApiKey)} className="absolute right-3 top-9 text-[#64748B] hover:text-[#0B2E2E]" title={showApiKey ? "Ascunde" : "Arată"}>
              {showApiKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
          <Field label="Google Place ID" value={s.google_place_id} onChange={(v) => change("google_place_id", v)} testid="g-place" />
          <p className="text-[11px] text-[#94A3B8] mt-1">
            Cum obții Place ID: Google → caută locația firmei → click pe profil → URL conține <code>place_id=...</code>. Sau folosește{" "}
            <a href="https://developers.google.com/maps/documentation/places/web-service/place-id" target="_blank" rel="noopener noreferrer" className="text-[#C49A20] hover:underline">Place ID Finder</a>.
          </p>
        </Section>

        <Section title="Contact" desc="Date de contact afișate în footer și pe pagina Contact.">
          <Field label="Telefon" value={s.contact_phone} onChange={(v) => change("contact_phone", v)} testid="contact-phone" />
          <Field label="Email" value={s.contact_email} onChange={(v) => change("contact_email", v)} testid="contact-email" />
          <Field label="Adresă birou" value={s.contact_address} onChange={(v) => change("contact_address", v)} testid="contact-address" />
          <Field label="Program de lucru" value={s.office_hours} onChange={(v) => change("office_hours", v)} testid="contact-hours" />
          <Field label="Titlu CTA contact (pagina /contact)" value={s.contact_cta_title} onChange={(v) => change("contact_cta_title", v)} testid="contact-cta-title" />
          <TextArea label="Text CTA contact" value={s.contact_cta_text} onChange={(v) => change("contact_cta_text", v)} rows={2} testid="contact-cta-text" />
        </Section>

        <Section title="Rețele sociale" desc="Linkuri către paginile FinExperts (lasă gol pentru a ascunde iconița).">
          <Field label="Facebook URL" value={s.social_facebook} onChange={(v) => change("social_facebook", v)} testid="social-fb" />
          <Field label="Instagram URL" value={s.social_instagram} onChange={(v) => change("social_instagram", v)} testid="social-ig" />
          <Field label="TikTok URL" value={s.social_tiktok} onChange={(v) => change("social_tiktok", v)} testid="social-tt" />
          <Field label="LinkedIn URL" value={s.social_linkedin} onChange={(v) => change("social_linkedin", v)} testid="social-li" />
        </Section>

        <Section title="Footer" desc="Texte legale și linkuri din partea de jos a site-ului.">
          <Field label="Copyright text" value={s.footer_copyright} onChange={(v) => change("footer_copyright", v)} testid="footer-copy" />
          <TextArea label="Notă footer (mențiuni legale generale)" value={s.footer_note} onChange={(v) => change("footer_note", v)} rows={2} testid="footer-note" />
          <Field label="Link Termeni / Politica de confidențialitate" value={s.footer_legal_link} onChange={(v) => change("footer_legal_link", v)} testid="footer-legal" />
          <Field label="Link ANPC" value={s.footer_anpc_link} onChange={(v) => change("footer_anpc_link", v)} testid="footer-anpc" />
          <Field label="Link SOL (Soluționarea Online a Litigiilor)" value={s.footer_sol_link} onChange={(v) => change("footer_sol_link", v)} testid="footer-sol" />
        </Section>

        <Section title="Analytics & Tracking" desc="Coduri Google Analytics, Facebook Pixel etc. Lasă gol dacă nu folosești.">
          <Field label="Google Analytics 4 (Measurement ID, ex: G-XXXXXXXX)" value={s.analytics_ga4_id} onChange={(v) => change("analytics_ga4_id", v)} testid="ga4" />
          <Field label="Facebook Pixel ID" value={s.analytics_facebook_pixel} onChange={(v) => change("analytics_facebook_pixel", v)} testid="fb-pixel" />
          <TextArea label="Script chat widget (HTML/JS personalizat, ex: Tawk.to, Crisp)" value={s.chat_widget_script} onChange={(v) => change("chat_widget_script", v)} rows={4} testid="chat-script" />
          <p className="text-[11px] text-[#94A3B8]">⚠️ Atenție: script-urile externe rulează cu permisiuni complete. Adaugă doar surse de încredere.</p>
        </Section>

        <Section title="Sistem" desc="Setări tehnice și de operare.">
          <Field label="Valoare IRCC afișată" value={s.ircc_value} onChange={(v) => change("ircc_value", v)} testid="sys-ircc" />
          <Toggle label="Permite înregistrări noi de clienți" checked={s.allow_new_registrations !== false} onChange={(v) => change("allow_new_registrations", v)} testid="sys-reg" />
          <Toggle label="Modul mentenanță (afișează doar landing page)" checked={!!s.maintenance_mode} onChange={(v) => change("maintenance_mode", v)} testid="sys-maint" />
        </Section>
      </div>

      {/* Sticky save bar when dirty */}
      {dirty && (
        <div className="sticky bottom-4 mt-6 bg-[#0B2E2E] text-white rounded-xl px-5 py-3 flex items-center justify-between shadow-lg" data-testid="dirty-bar">
          <div className="text-sm">Ai modificări nesalvate.</div>
          <button onClick={save} disabled={saving} className="bg-[#C49A20] hover:bg-[#B08B1C] text-[#0B2E2E] text-sm font-bold px-4 py-2 rounded-lg flex items-center gap-2">
            <Save className="h-3.5 w-3.5" /> {saving ? "Se salvează…" : "Salvează acum"}
          </button>
        </div>
      )}
    </div>
  );
}

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[#F1F5F9] bg-[#FAFBFC]">
        <h3 className="text-sm font-bold text-[#0B2E2E] uppercase tracking-wider">{title}</h3>
        {desc && <p className="text-xs text-[#64748B] mt-0.5">{desc}</p>}
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", testid }: { label: string; value: any; onChange: (v: string) => void; type?: string; testid?: string }) {
  return (
    <label className="block">
      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">{label}</span>
      <input type={type} value={value ?? ""} onChange={(e) => onChange(e.target.value)} data-testid={testid}
             className="w-full text-sm px-3 py-2 border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B2E2E]" />
    </label>
  );
}

function TextArea({ label, value, onChange, rows = 3, testid }: { label: string; value: any; onChange: (v: string) => void; rows?: number; testid?: string }) {
  return (
    <label className="block">
      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">{label}</span>
      <textarea rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} data-testid={testid}
                className="w-full text-sm px-3 py-2 border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B2E2E] resize-none" />
    </label>
  );
}

function SelectField({ label, value, onChange, options, testid }: { label: string; value: string; onChange: (v: string) => void; options: { v: string; l: string }[]; testid?: string }) {
  return (
    <label className="block">
      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} data-testid={testid}
              className="w-full text-sm px-3 py-2 border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B2E2E] bg-white">
        {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </label>
  );
}

function Toggle({ label, checked, onChange, testid }: { label: string; checked: boolean; onChange: (v: boolean) => void; testid?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <span className="text-sm text-[#0B2E2E]">{label}</span>
      <button type="button" onClick={() => onChange(!checked)} data-testid={testid} data-state={checked ? "on" : "off"}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all ${
                checked ? "bg-[#2E7D5B] text-white hover:bg-[#236648]" : "bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]"
              }`}>
        {checked ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
        {checked ? "Activ" : "Inactiv"}
      </button>
    </div>
  );
}
