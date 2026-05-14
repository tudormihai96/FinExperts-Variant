import { useEffect, useState } from "react";
import { authHeaders } from "@/lib/auth";
import { Building2, Check, X, RefreshCw, Save } from "lucide-react";

const API_BASE: string = (import.meta as any).env?.VITE_API_BASE_URL ?? "";

type Bank = {
  id: string; name: string; logo?: string | null; initials?: string; color?: string | null;
  rate_personal: string | number; rate_ipotecar: string | number;
  dae_personal?: string | number | null; dae_ipotecar?: string | number | null;
  rating: string | number;
  badge?: string | null; badge_color?: string | null;
  is_active: boolean; is_featured: boolean;
  is_featured_personal: boolean; is_featured_ipotecar: boolean;
  display_order: number;
};

function n(v: any) { return v === null || v === undefined || v === "" ? "" : String(v); }

export default function BanksAdminTab() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string>("");

  const load = () => {
    setLoading(true);
    fetch(`${API_BASE}/api/admin/banks`, { headers: { ...authHeaders() } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.statusText)))
      .then((d) => setBanks(d))
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const update = async (id: string, patch: Partial<Bank>) => {
    setSaving(id); setError("");
    try {
      const r = await fetch(`${API_BASE}/api/admin/banks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(patch),
      });
      if (!r.ok) throw new Error((await r.json()).error || "save failed");
      const updated = await r.json();
      setBanks((prev) => prev.map((b) => (b.id === id ? updated : b)));
    } catch (e: any) {
      setError(e.message || "Eroare la salvare");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2E2E] flex items-center gap-2">
            <Building2 className="h-6 w-6" /> Bănci
          </h1>
          <p className="text-sm text-[#64748B]">Activează/dezactivează bănci și ajustează dobânzile. Top 3 se recalculează automat.</p>
        </div>
        <button
          onClick={load}
          data-testid="btn-reload-banks"
          className="flex items-center gap-2 text-sm text-[#64748B] hover:text-[#0B2E2E] px-3 py-2 rounded-lg hover:bg-white border border-transparent hover:border-[#E2E8F0]"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Reîncarcă
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4" data-testid="banks-error">{error}</div>
      )}

      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="banks-admin-table">
            <thead className="bg-[#F8FAFC] text-[11px] uppercase tracking-wider text-[#64748B] border-b border-[#E2E8F0]">
              <tr>
                <th className="text-left px-4 py-3">Bancă</th>
                <th className="text-center px-3 py-3">Activă</th>
                <th className="text-center px-3 py-3">Top — Personal</th>
                <th className="text-center px-3 py-3">Top — Ipotecar</th>
                <th className="text-right px-3 py-3">Dob. personal</th>
                <th className="text-right px-3 py-3">Dob. ipotecar</th>
                <th className="text-right px-3 py-3">DAE pers.</th>
                <th className="text-right px-3 py-3">DAE ipot.</th>
                <th className="text-center px-3 py-3">Ordine</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={9} className="text-center py-8 text-[#94A3B8]">Se încarcă…</td></tr>
              )}
              {!loading && banks.map((b) => (
                <tr key={b.id} className="border-t border-[#F1F5F9] hover:bg-[#FAFBFC]" data-testid={`bank-row-${b.id}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center overflow-hidden shrink-0"
                           style={{ background: b.logo ? "#fff" : (b.color || "#0B2E2E") }}>
                        {b.logo ? <img src={b.logo} alt="" className="max-w-[26px] max-h-[26px]" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
                                : <span className="text-white text-[10px] font-bold">{b.initials || b.name.slice(0, 2).toUpperCase()}</span>}
                      </div>
                      <div>
                        <div className="font-semibold text-[#0B2E2E]">{b.name}</div>
                        <div className="text-[10px] text-[#94A3B8] uppercase tracking-wider">{b.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <ToggleButton
                      checked={b.is_active}
                      disabled={saving === b.id}
                      onChange={(v) => update(b.id, { is_active: v })}
                      labels={["Activă", "Inactivă"]}
                      testid={`toggle-active-${b.id}`}
                    />
                  </td>
                  <td className="px-3 py-3 text-center">
                    <ToggleButton
                      checked={b.is_featured_personal !== false}
                      disabled={saving === b.id || !b.is_active}
                      onChange={(v) => update(b.id, { is_featured_personal: v })}
                      labels={["În Top 3", "Ascuns"]}
                      testid={`toggle-featured-personal-${b.id}`}
                    />
                  </td>
                  <td className="px-3 py-3 text-center">
                    <ToggleButton
                      checked={b.is_featured_ipotecar !== false}
                      disabled={saving === b.id || !b.is_active}
                      onChange={(v) => update(b.id, { is_featured_ipotecar: v })}
                      labels={["În Top 3", "Ascuns"]}
                      testid={`toggle-featured-ipotecar-${b.id}`}
                    />
                  </td>
                  <NumCell value={b.rate_personal} onSave={(v) => update(b.id, { rate_personal: v as any })} testid={`rate-personal-${b.id}`} />
                  <NumCell value={b.rate_ipotecar} onSave={(v) => update(b.id, { rate_ipotecar: v as any })} testid={`rate-ipotecar-${b.id}`} />
                  <NumCell value={b.dae_personal} onSave={(v) => update(b.id, { dae_personal: v as any })} testid={`dae-personal-${b.id}`} />
                  <NumCell value={b.dae_ipotecar} onSave={(v) => update(b.id, { dae_ipotecar: v as any })} testid={`dae-ipotecar-${b.id}`} />
                  <NumCell value={b.display_order} onSave={(v) => update(b.id, { display_order: Number(v) })} testid={`order-${b.id}`} integer />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-[#94A3B8] mt-3">
        💡 Coloana <strong>Top — Personal</strong> și <strong>Top — Ipotecar</strong> stabilesc separat care bănci apar în secțiunea "TOP 3 OFERTE" pe fiecare tip de credit. Băncile <strong>Inactivă</strong> sunt ascunse complet de pe site.
      </p>
    </div>
  );
}

function ToggleButton({
  checked, onChange, disabled, labels, testid,
}: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; labels: [string, string]; testid?: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      data-testid={testid}
      data-state={checked ? "on" : "off"}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all ${
        checked
          ? "bg-[#2E7D5B] text-white hover:bg-[#236648]"
          : "bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      {checked ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
      {checked ? labels[0] : labels[1]}
    </button>
  );
}

function NumCell({
  value, onSave, max, step = 0.01, integer, testid, icon,
}: { value: any; onSave: (v: string | number) => void; max?: number; step?: number; integer?: boolean; testid?: string; icon?: React.ReactNode }) {
  const [v, setV] = useState<string>(n(value));
  const [dirty, setDirty] = useState(false);
  useEffect(() => { setV(n(value)); setDirty(false); }, [value]);
  return (
    <td className="px-2 py-2 text-right">
      <div className="inline-flex items-center gap-1">
        {icon}
        <input
          type="number" step={step} max={max}
          value={v}
          onChange={(e) => { setV(e.target.value); setDirty(true); }}
          onBlur={() => { if (dirty) onSave(integer ? parseInt(v, 10) || 0 : v); }}
          onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
          data-testid={testid}
          className={`w-20 text-right text-sm px-2 py-1 rounded-md border ${dirty ? "border-[#C49A20] bg-[#FFFBEB]" : "border-transparent hover:border-[#E2E8F0]"} focus:outline-none focus:border-[#0B2E2E]`}
        />
      </div>
    </td>
  );
}
