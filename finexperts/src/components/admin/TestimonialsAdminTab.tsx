import { useEffect, useState } from "react";
import { authHeaders } from "@/lib/auth";
import { MessageSquare, Plus, Trash2, Star, Eye, EyeOff, RefreshCw } from "lucide-react";

const API_BASE: string = (import.meta as any).env?.VITE_API_BASE_URL ?? "";

type Testimonial = {
  id: string; name: string; role?: string | null; rating: number;
  text: string; avatar_url?: string | null; source: string;
  is_published: boolean; display_order: number; created_at?: string;
};

export default function TestimonialsAdminTab() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<Partial<Testimonial>>({ name: "", role: "", rating: 5, text: "", avatar_url: "" });

  const load = () => {
    setLoading(true);
    fetch(`${API_BASE}/api/admin/testimonials`, { headers: { ...authHeaders() } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.statusText)))
      .then(setItems)
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    setError("");
    if (!form.name || !form.text || !form.rating) { setError("Completează toate câmpurile obligatorii"); return; }
    try {
      const r = await fetch(`${API_BASE}/api/admin/testimonials`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          name: form.name, role: form.role || null, rating: Number(form.rating),
          text: form.text, avatar_url: form.avatar_url || null,
        }),
      });
      if (!r.ok) throw new Error((await r.json()).error || "save failed");
      setForm({ name: "", role: "", rating: 5, text: "", avatar_url: "" });
      setAdding(false);
      load();
    } catch (e: any) { setError(e.message); }
  };

  const update = async (id: string, patch: Partial<Testimonial>) => {
    setError("");
    try {
      const r = await fetch(`${API_BASE}/api/admin/testimonials/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(patch),
      });
      if (!r.ok) throw new Error("save failed");
      const updated = await r.json();
      setItems((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (e: any) { setError(e.message); }
  };

  const del = async (id: string) => {
    if (!confirm("Ștergi acest testimonial?")) return;
    try {
      const r = await fetch(`${API_BASE}/api/admin/testimonials/${id}`, {
        method: "DELETE", headers: { ...authHeaders() },
      });
      if (!r.ok) throw new Error("delete failed");
      setItems((prev) => prev.filter((t) => t.id !== id));
    } catch (e: any) { setError(e.message); }
  };

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2E2E] flex items-center gap-2">
            <MessageSquare className="h-6 w-6" /> Testimoniale
          </h1>
          <p className="text-sm text-[#64748B]">Gestionează review-urile clienților afișate pe homepage.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} data-testid="btn-reload-tests" className="flex items-center gap-2 text-sm text-[#64748B] hover:text-[#0B2E2E] px-3 py-2 rounded-lg hover:bg-white border border-transparent hover:border-[#E2E8F0]">
            <RefreshCw className="h-3.5 w-3.5" /> Reîncarcă
          </button>
          <button onClick={() => setAdding(true)} data-testid="btn-add-testimonial" className="flex items-center gap-2 text-sm font-semibold text-white bg-[#0B2E2E] hover:bg-[#132846] px-4 py-2 rounded-lg">
            <Plus className="h-3.5 w-3.5" /> Adaugă
          </button>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

      {adding && (
        <div className="bg-white border border-[#C49A20] rounded-2xl p-5 mb-5" data-testid="add-testimonial-form">
          <h3 className="text-sm font-bold text-[#0B2E2E] uppercase tracking-wider mb-4">Adaugă testimonial nou</h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Field label="Nume *" value={form.name || ""} onChange={(v) => setForm({ ...form, name: v })} testid="input-name" />
            <Field label="Localitate / Tip credit" value={form.role || ""} onChange={(v) => setForm({ ...form, role: v })} testid="input-role" />
            <RatingPicker value={Number(form.rating || 5)} onChange={(v) => setForm({ ...form, rating: v })} />
            <Field label="URL avatar (opțional)" value={form.avatar_url || ""} onChange={(v) => setForm({ ...form, avatar_url: v })} testid="input-avatar" />
          </div>
          <label className="block mb-3">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">Text testimonial *</span>
            <textarea rows={3} value={form.text || ""} onChange={(e) => setForm({ ...form, text: e.target.value })}
              className="w-full text-sm px-3 py-2 border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B2E2E]"
              data-testid="input-text" />
          </label>
          <div className="flex gap-2">
            <button onClick={create} data-testid="btn-save-testimonial" className="bg-[#0B2E2E] hover:bg-[#132846] text-white text-sm font-semibold px-4 py-2 rounded-lg">Salvează</button>
            <button onClick={() => setAdding(false)} className="text-sm text-[#64748B] px-4 py-2">Renunță</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading && <div className="col-span-2 text-center text-[#94A3B8] py-8">Se încarcă…</div>}
        {!loading && items.length === 0 && (
          <div className="col-span-2 text-center text-[#94A3B8] py-12 bg-white border border-dashed border-[#E2E8F0] rounded-2xl">
            Niciun testimonial. Apasă "Adaugă" pentru primul.
          </div>
        )}
        {items.map((t) => (
          <article key={t.id} data-testid={`testimonial-card-${t.id}`} className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                {t.avatar_url ? <img src={t.avatar_url} className="w-10 h-10 rounded-full" alt="" />
                              : <div className="w-10 h-10 rounded-full bg-[#0B2E2E] text-white flex items-center justify-center text-xs font-bold">
                                  {t.name.split(" ").map((s) => s[0]).slice(0, 2).join("")}
                                </div>}
                <div>
                  <div className="text-sm font-semibold text-[#0B2E2E]">{t.name}</div>
                  {t.role && <div className="text-xs text-[#64748B]">{t.role}</div>}
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => update(t.id, { is_published: !t.is_published })}
                        data-testid={`toggle-pub-${t.id}`}
                        title={t.is_published ? "Ascunde" : "Publică"}
                        className={`p-1.5 rounded-md ${t.is_published ? "text-[#2E7D5B] bg-green-50" : "text-[#94A3B8] bg-[#F1F5F9]"}`}>
                  {t.is_published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button onClick={() => del(t.id)} data-testid={`btn-del-${t.id}`} className="p-1.5 rounded-md text-red-600 bg-red-50 hover:bg-red-100">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-0.5 mb-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-3.5 w-3.5 ${i < t.rating ? "fill-[#C49A20] text-[#C49A20]" : "text-[#E2E8F0]"}`} />
              ))}
            </div>
            <p className="text-sm text-[#334155] leading-relaxed line-clamp-4">{t.text}</p>
            <div className="text-[10px] text-[#94A3B8] mt-3 uppercase tracking-wider">
              {t.source} {t.is_published ? "• Publicat" : "• Nepublicat"}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, testid }: { label: string; value: string; onChange: (v: string) => void; testid?: string }) {
  return (
    <label className="block">
      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} data-testid={testid}
             className="w-full text-sm px-3 py-2 border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B2E2E]" />
    </label>
  );
}

function RatingPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">Rating *</span>
      <div className="flex gap-1" data-testid="rating-picker">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => onChange(n)}
                  className="p-1 hover:scale-110 transition-transform">
            <Star className={`h-6 w-6 ${n <= value ? "fill-[#C49A20] text-[#C49A20]" : "text-[#E2E8F0]"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
