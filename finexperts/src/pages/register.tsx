import { useState } from "react";
import { Link, useLocation } from "wouter";
import { getClientAccounts, setClientAccounts, useAuth } from "@/lib/auth";
import { AlertCircle, CheckCircle, Eye, EyeOff } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

async function apiRegister(name: string, email: string, password: string) {
  try {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    return { ok: res.ok, status: res.status, data: await res.json() };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const emailNorm = email.trim().toLowerCase();
    const result = await apiRegister(name.trim(), emailNorm, password);

    if (result.ok && result.data?.token) {
      // Persist token and user, then attempt login to populate context
      localStorage.setItem("finexperts_token", result.data.token);
      localStorage.setItem("finexperts_user", JSON.stringify({
        id: result.data.user.id,
        email: result.data.user.email,
        name: result.data.user.name,
        role: result.data.user.role,
        brokerId: result.data.user.brokerId,
        loginAt: Date.now(),
      }));
      const lr = await login(emailNorm, password);
      setLoading(false);
      if (lr.success) { setLocation("/cont"); return; }
      setLocation("/login");
      return;
    }

    if (result.status === 409) {
      setError("Exista deja un cont cu acest email.");
      setLoading(false);
      return;
    }

    setError(result.data?.error || "Eroare la inregistrare. Reincearca.");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <img
            src="https://customer-assets.emergentagent.com/job_kiwi-credit-calc/artifacts/79s0uoxb_logo2_corectr.png"
            alt="FinExperts"
            className="h-10 mx-auto mb-5"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
          <h1 className="text-2xl font-bold text-[#0B2E2E]">Creează cont gratuit</h1>
          <p className="text-sm text-[#64748B] mt-1">Aplică credite și urmărești ofertele tale</p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-7 mb-4">
          <div className="space-y-2 mb-5 pb-5 border-b border-[#E2E8F0]">
            {[
              "Urmărești starea aplicărilor tale",
              "Acces rapid la toate asigurările",
              "Consultanță gratuită de la broker",
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-[#2E7D5B] shrink-0" />
                <span className="text-sm text-[#64748B]">{text}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B2E2E] uppercase tracking-wider mb-1.5">Nume complet</label>
              <input
                data-testid="input-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ion Popescu"
                required
                disabled={loading}
                className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#0B2E2E] transition-colors disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2E2E] uppercase tracking-wider mb-1.5">Email</label>
              <input
                data-testid="input-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ion@exemplu.ro"
                required
                disabled={loading}
                className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#0B2E2E] transition-colors disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2E2E] uppercase tracking-wider mb-1.5">Parolă</label>
              <div className="relative">
                <input
                  data-testid="input-password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minim 8 caractere"
                  required
                  minLength={8}
                  disabled={loading}
                  className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2.5 pr-10 text-sm focus:outline-none focus:border-[#0B2E2E] transition-colors disabled:opacity-50"
                />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B2E2E]">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              data-testid="btn-register"
              disabled={loading}
              className="w-full bg-[#0B2E2E] hover:bg-[#132846] text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : null}
              {loading ? "Se creează contul..." : "Creează cont gratuit"}
            </button>
          </form>

          <p className="mt-4 text-[10px] text-[#94A3B8] text-center leading-relaxed">
            Prin crearea contului ești de acord cu{" "}
            <Link href="/termeni" className="underline hover:text-[#0B2E2E]">Termenii</Link>{" "}
            și{" "}
            <Link href="/confidentialitate" className="underline hover:text-[#0B2E2E]">Politica de confidențialitate</Link>.
          </p>

          <div className="mt-5 pt-5 border-t border-[#E2E8F0] text-center text-sm text-[#64748B]">
            Ai deja cont?{" "}
            <Link href="/login" className="text-[#0B2E2E] font-semibold hover:text-[#C49A20] transition-colors">
              Conectare
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
