import { ReactNode, useEffect } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CookieConsent from "../ui/CookieConsent";
import { useSiteSettings, v } from "@/lib/use-settings";

const ANN_COLORS: Record<string, string> = {
  gold:  "bg-[#C49A20] text-[#0B2E2E]",
  green: "bg-[#2E7D5B] text-white",
  red:   "bg-[#C4432F] text-white",
  blue:  "bg-[#1E40AF] text-white",
};

function injectGA4(measurementId: string) {
  if (!measurementId || typeof window === "undefined") return;
  if (document.querySelector(`script[data-ga4="${measurementId}"]`)) return;
  const s1 = document.createElement("script");
  s1.async = true;
  s1.dataset.ga4 = measurementId;
  s1.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(s1);
  const s2 = document.createElement("script");
  s2.dataset.ga4 = measurementId + "-init";
  s2.text = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}');`;
  document.head.appendChild(s2);
}

function injectFbPixel(pixelId: string) {
  if (!pixelId || typeof window === "undefined") return;
  if (document.querySelector(`script[data-fbpixel="${pixelId}"]`)) return;
  const s = document.createElement("script");
  s.dataset.fbpixel = pixelId;
  s.text = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`;
  document.head.appendChild(s);
}

export default function Layout({ children }: { children: ReactNode }) {
  const s = useSiteSettings();

  // SEO meta
  useEffect(() => {
    if (s.seo_title) document.title = s.seo_title;
    const setMeta = (name: string, content: string | null | undefined) => {
      if (!content) return;
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("name", name);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    };
    setMeta("description", s.seo_description as any);
    setMeta("keywords", s.seo_keywords as any);
  }, [s.seo_title, s.seo_description, s.seo_keywords]);

  // Analytics
  useEffect(() => {
    if (s.analytics_ga4_id) injectGA4(s.analytics_ga4_id);
    if (s.analytics_facebook_pixel) injectFbPixel(s.analytics_facebook_pixel);
  }, [s.analytics_ga4_id, s.analytics_facebook_pixel]);

  const annColor = ANN_COLORS[v(s.announcement_color, "gold")] || ANN_COLORS.gold;

  if (s.maintenance_mode) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#0B2E2E] text-white text-center px-6">
        <div>
          <div className="text-xs font-bold text-[#C49A20] uppercase tracking-widest mb-3">FinExperts</div>
          <h1 className="text-3xl font-bold mb-3">Site în mentenanță</h1>
          <p className="text-white/70 max-w-md">Revenim foarte curând. Pentru urgențe ne poți contacta la <a className="text-[#C49A20] underline" href={`mailto:${v(s.contact_email, "office@finexperts.ro")}`}>{v(s.contact_email, "office@finexperts.ro")}</a>.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans">
      {s.announcement_active && s.announcement_text && (
        <div className={`${annColor} text-xs font-semibold px-4 py-2 text-center`} data-testid="announcement-bar">
          {s.announcement_text}
        </div>
      )}
      {s.promo_banner_active && s.promo_banner_text && (
        <a
          href={v(s.promo_banner_link, "#")}
          target={s.promo_banner_link?.startsWith("http") ? "_blank" : undefined}
          rel="noopener noreferrer"
          className="block bg-[#0B2E2E] border-b border-[#C49A20]/30 text-white text-sm font-medium px-4 py-2.5 text-center hover:bg-[#0a2525] transition-colors"
          data-testid="promo-banner"
        >
          {s.promo_banner_text} <span className="text-[#C49A20]">→</span>
        </a>
      )}
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieConsent />
    </div>
  );
}
