import { useEffect, useState } from "react";
import { Star } from "lucide-react";

const API_BASE: string = (import.meta as any).env?.VITE_API_BASE_URL ?? "";

type Testimonial = {
  id: string; name: string; role?: string | null; rating: number;
  text: string; avatar_url?: string | null; source?: string; created_at?: string;
};

export default function Testimonials({ title = "Ce spun clienții noștri", subtitle }: { title?: string; subtitle?: string }) {
  const [items, setItems] = useState<Testimonial[]>([]);
  useEffect(() => {
    fetch(`${API_BASE}/api/testimonials`).then((r) => r.json())
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setItems([]));
  }, []);
  if (!items.length) return null;
  return (
    <section className="py-20 bg-gradient-to-b from-[#F8FAFC] to-white" data-testid="testimonials-section">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <span className="inline-block text-[10px] font-bold tracking-[0.2em] uppercase text-[#C49A20] mb-3">
            Testimoniale
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#0B2E2E]">{title}</h2>
          {subtitle && <p className="text-[#64748B] mt-3 max-w-2xl mx-auto">{subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {items.slice(0, 6).map((t) => (
            <article
              key={t.id}
              data-testid={`testimonial-${t.id}`}
              className="relative bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
            >
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < t.rating ? "fill-[#C49A20] text-[#C49A20]" : "text-[#E2E8F0]"}`} />
                ))}
                {t.source === "google" && (
                  <span className="ml-auto text-[10px] font-semibold text-[#4285F4] uppercase tracking-wider">Google</span>
                )}
              </div>
              <p className="text-sm text-[#334155] leading-relaxed line-clamp-5">{t.text}</p>
              <div className="flex items-center gap-3 mt-5 pt-5 border-t border-[#F1F5F9]">
                {t.avatar_url ? (
                  <img src={t.avatar_url} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#0B2E2E] text-white flex items-center justify-center text-sm font-bold">
                    {t.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-sm font-semibold text-[#0B2E2E]">{t.name}</div>
                  {t.role && <div className="text-xs text-[#64748B]">{t.role}</div>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
