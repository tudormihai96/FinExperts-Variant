import { Link, useParams } from "wouter";
import { formatRON } from "@/lib/data";
import { useBanks } from "@/lib/store-hooks";
import {
  Star,
  ArrowLeft,
  CheckCircle,
  XCircle,
  ExternalLink,
  ArrowRight,
} from "lucide-react";

const conditions: Record<string, string[]> = {
  "intesa-sanpaolo": ["Vârsta: 19–65/70 ani", "Venit net minim: 4.000 RON"],
  bcr: ["Vârsta: 18–63/65/70 ani", "Venit net minim: 2.500 RON"],
  "garanti-bbva": ["Vârsta: 18–65 ani", "Venit net minim: 2.500 RON"],
  unicredit: ["Vârsta: 18–65 ani", "Venit net minim: 2.500 RON"],
  brd: ["Vârsta: 21–65 ani", "Venit net minim: 2.000 RON"],
  raiffeisen: ["Vârsta: 21–65/70 ani", "Venit net minim: 510 EUR"],
  "exim-bank": ["Vârsta: 22–70 ani", "Venit net minim: 1.600 RON"],
  "libra-bank": ["Vârsta: 18–70 ani", "Venit net minim: 2.500 RON"],
  "patria-bank": ["Vârsta: 18–75 ani", "Venit net minim: 2.574 RON"],
  "nexent-bank": ["Vârsta: 18–70 ani", "Venit net minim: 2.574 RON"],
};

const officialSites: Record<string, string> = {
  "intesa-sanpaolo": "https://www.intesasanpaolobank.ro",
  bcr: "https://www.bcr.ro",
  "garanti-bbva": "https://www.garantibbva.ro",
  unicredit: "https://www.unicredit.ro",
  brd: "https://www.brd.ro",
  raiffeisen: "https://www.raiffeisen.ro",
  "exim-bank": "https://www.eximbank.ro",
  "libra-bank": "https://www.librabank.ro",
  "patria-bank": "https://www.patriabank.ro",
  "nexent-bank": "https://www.nexentbank.ro",
};

export default function BankDetailPage() {
  const banks = useBanks();
  const params = useParams<{ slug: string }>();
  const slug = params.slug || "";
  const bank = banks.find((b) => b.slug === slug);

  if (!bank) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#0B2E2E] mb-4">
            Banca nu a fost găsită
          </h1>
          <Link href="/banci">
            <button className="bg-[#0B2E2E] text-white px-6 py-2 rounded-lg">
              Înapoi la bănci
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const conds = conditions[slug] || [
    "Vârsta: 18–65 ani",
    "Venit net minim: 1.500 RON",
    "Cetățenie română",
    "Dosar complet",
  ];
  const siteUrl = officialSites[slug] || "#";

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link
          href="/banci"
          className="inline-flex items-center gap-1.5 text-sm text-[#64748B] hover:text-[#0B2E2E] mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Înapoi la toate băncile
        </Link>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 mb-6 flex items-start gap-5">
          <div
            className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 overflow-hidden"
            style={{ backgroundColor: bank.color }}
          >
            <img
              src={bank.logo}
              alt={bank.name}
              className="w-full h-full object-contain p-1.5"
              onError={(e) => {
                const img = e.target as HTMLImageElement;
                img.style.display = "none";
                const parent = img.parentElement;
                if (parent) {
                  const fallback = document.createElement("span");
                  fallback.textContent = bank.initials;
                  fallback.className = "text-white text-sm font-bold";
                  parent.appendChild(fallback);
                }
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-[#0B2E2E] mb-1.5">
              {bank.name}
            </h1>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${s <= Math.round(bank.rating) ? "fill-[#C49A20] text-[#C49A20]" : "fill-gray-200 text-gray-200"}`}
                  />
                ))}
                <span className="text-sm text-[#64748B] ml-1">
                  {bank.rating.toFixed(1)}
                </span>
              </div>
              <a
                href={siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-[#64748B] hover:text-[#0B2E2E] transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Site oficial
              </a>
              {bank.badge && (
                <span
                  className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: (bank.badgeColor || "#C49A20") + "20",
                    color: bank.badgeColor || "#C49A20",
                  }}
                >
                  {bank.badge}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          <div className="space-y-5">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <h2 className="text-base font-semibold text-[#0B2E2E] mb-3">
                Despre {bank.name}
              </h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                {bank.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
                <h3 className="text-xs font-bold text-[#2E7D5B] uppercase tracking-wider mb-4">
                  Avantaje
                </h3>
                <div className="space-y-2.5">
                  {bank.advantages.map((adv, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-[#2E7D5B] shrink-0 mt-0.5" />
                      <span className="text-sm text-[#64748B]">{adv}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
                <h3 className="text-xs font-bold text-[#C4432F] uppercase tracking-wider mb-4">
                  Dezavantaje
                </h3>
                <div className="space-y-2.5">
                  {bank.disadvantages.map((dis, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 text-[#C4432F] shrink-0 mt-0.5" />
                      <span className="text-sm text-[#64748B]">{dis}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E2E8F0]">
                <h3 className="text-base font-semibold text-[#0B2E2E]">
                  Ofertele disponibile
                </h3>
              </div>

              <div className="p-6 border-b border-[#E2E8F0]">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="font-semibold text-[#0B2E2E] mb-0.5">
                      Credit de nevoi personale
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#64748B]">DAE</div>
                    <div className="text-lg font-bold text-[#0B2E2E]">
                      de la {bank.daePersonal.toFixed(2)}%
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <div className="text-xs text-[#64748B] mb-0.5">Dobândă</div>
                    <div className="text-sm font-semibold text-[#0B2E2E]">
                      de la {bank.ratePersonal.toFixed(2)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#64748B] mb-0.5">Sumă</div>
                    <div className="text-xs text-[#64748B]">
                      {formatRON(bank.minAmountPersonal)} –{" "}
                      {formatRON(bank.maxAmountPersonal)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#64748B] mb-0.5">
                      Perioadă
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {bank.minMonthsPersonal} – {bank.maxMonthsPersonal} luni
                    </div>
                  </div>
                </div>
                <Link href="/aplica">
                  <button className="flex items-center gap-1.5 border border-[#0B2E2E] text-[#0B2E2E] text-xs font-semibold px-4 py-2 rounded-lg hover:bg-[#0B2E2E] hover:text-white transition-colors">
                    Aplică <ArrowRight className="h-3 w-3" />
                  </button>
                </Link>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="font-semibold text-[#0B2E2E] mb-0.5">
                      Credit ipotecar
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#64748B]">DAE</div>
                    <div className="text-lg font-bold text-[#0B2E2E]">
                      de la {bank.daeIpotecar.toFixed(2)}%
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <div className="text-xs text-[#64748B] mb-0.5">Dobândă</div>
                    <div className="text-sm font-semibold text-[#0B2E2E]">
                      de la {bank.rateIpotecar.toFixed(2)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#64748B] mb-0.5">Sumă</div>
                    <div className="text-xs text-[#64748B]">
                      {formatRON(bank.minAmountIpotecar)} –{" "}
                      {formatRON(bank.maxAmountIpotecar)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#64748B] mb-0.5">
                      Perioadă
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {bank.minMonthsIpotecar} – {bank.maxMonthsIpotecar} luni
                    </div>
                  </div>
                </div>
                <Link href="/aplica">
                  <button className="flex items-center gap-1.5 border border-[#0B2E2E] text-[#0B2E2E] text-xs font-semibold px-4 py-2 rounded-lg hover:bg-[#0B2E2E] hover:text-white transition-colors">
                    Aplică <ArrowRight className="h-3 w-3" />
                  </button>
                </Link>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <h3 className="text-base font-semibold text-[#0B2E2E] mb-4">
                Condiții de eligibilitate
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {conds.map((cond, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#0B2E2E]/8 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-[9px] font-bold text-[#0B2E2E]">
                        {i + 1}
                      </span>
                    </div>
                    <span className="text-sm text-[#64748B]">{cond}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sticky top-6">
              <div className="text-xs font-bold text-[#C49A20] uppercase tracking-wider mb-2">
                Aplică direct
              </div>
              <h3 className="text-xl font-bold text-[#0B2E2E] mb-3">
                Primești ofertă în 24h
              </h3>
              <p className="text-sm text-[#64748B] mb-5 leading-relaxed">
                Trimite datele prin FinExperts și un consilier te va contacta în
                maxim o zi lucrătoare.
              </p>
              <Link href="/aplica">
                <button
                  data-testid="btn-apply-bank"
                  className="w-full bg-[#0B2E2E] hover:bg-[#132846] text-white font-semibold py-3 rounded-xl transition-colors mb-2"
                >
                  Aplică la {bank.name}
                </button>
              </Link>
              <p className="text-xs text-[#64748B] text-center">
                Aplicarea este gratuită și fără obligații.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
