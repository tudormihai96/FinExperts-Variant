import { useState, useMemo, useCallback } from "react";
import {
  calculateMonthlyPayment, formatRON,
  getCurrentIRCC, getCurrentIRCCLabel,
} from "@/lib/data";
import { useBanks } from "@/lib/store-hooks";
import { SliderInput } from "./CreditCalculator";
import {
  Download, Share2, CheckCircle, Building2, Shield,
  Calculator, ChevronDown, ChevronUp, Star, EyeOff,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";

const IRCC = getCurrentIRCC();
const IRCC_LABEL = getCurrentIRCCLabel();

function shortName(name: string) {
  return name
    .replace("Raiffeisen Bank", "Raiffeisen")
    .replace("Garanti BBVA", "Garanti")
    .replace("Exim Banca Românească", "Exim")
    .replace("Intesa Sanpaolo Bank", "Intesa")
    .replace("Libra Internet Bank", "Libra")
    .replace("Nexent Bank", "Nexent")
    .replace("UniCredit Bank", "UniCredit");
}

function buildAmortization(principal: number, annualRate: number, months: number, limitMonths: number) {
  const r = annualRate / 12 / 100;
  const payment = r === 0
    ? principal / months
    : principal * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);

  const data: { luna: number; dobanda: number; capital: number; sold: number }[] = [];
  let balance = principal;
  const cap = Math.min(limitMonths, months);
  for (let m = 1; m <= cap; m++) {
    const interest = balance * r;
    const principalPaid = payment - interest;
    balance = Math.max(0, balance - principalPaid);
    data.push({
      luna: m,
      dobanda: Math.round(interest),
      capital: Math.round(principalPaid),
      sold: Math.round(balance),
    });
  }
  return { data, payment };
}

function fmt(n: number) {
  return n.toLocaleString("ro-RO") + " RON";
}

interface PrintViewProps {
  clientName: string;
  type: "personal" | "ipotecar";
  bankName: string;
  bankLogo: string;
  bankInitials: string;
  bankColor: string;
  rate: number;
  dae: number;
  creditAmount: number;
  avansRON: number;
  months: number;
  monthly: number;
  totalRambursat: number;
  totalDobanda: number;
  fixedPeriodMonths: number;
  costNotariatRON: number;
  costEvaluare: number;
  costPAD: number;
  costAsigurareViata: number;
  costAnalizaBanca: number;
  totalPADDurataCredit: number;
  totalViataCredit: number;
  totalClientComplet: number;
}

function PrintView(props: PrintViewProps) {
  const {
    clientName, type, bankName, bankLogo, bankInitials, bankColor,
    rate, dae, creditAmount, avansRON, months, monthly,
    totalRambursat, totalDobanda, fixedPeriodMonths,
    costNotariatRON, costEvaluare, costPAD,
    costAsigurareViata, costAnalizaBanca,
    totalPADDurataCredit, totalViataCredit, totalClientComplet,
  } = props;

  const isIp = type === "ipotecar";
  const capMonths = Math.min(fixedPeriodMonths, months);
  const { data: chartData } = buildAmortization(creditAmount, rate, months, capMonths);

  const today = new Date().toLocaleDateString("ro-RO", {
    day: "2-digit", month: "long", year: "numeric",
  });

  return (
    <div className="hidden print:block" style={{ fontFamily: "Arial, sans-serif", color: "#0B2E2E" }}>
      <style>{`
        @page { size: A4; margin: 16mm 14mm; }
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .broker-only { display: none !important; }
        }
      `}</style>

      {/* ── Header ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, paddingBottom: 14, borderBottom: "2px solid #0B2E2E" }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#0B2E2E", letterSpacing: "-0.5px" }}>FinExperts</div>
          <div style={{ fontSize: 10, color: "#64748B", marginTop: 2 }}>Broker credite · Partener KIWI Finance · Autorizat BNR</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 9, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.5px" }}>Simulare {isIp ? "Credit Ipotecar" : "Credit Nevoi Personale"}</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#0B2E2E", marginTop: 2 }}>{today}</div>
          {clientName && (
            <>
              <div style={{ fontSize: 9, color: "#94A3B8", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Pregătit pentru</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#C49A20" }}>{clientName}</div>
            </>
          )}
        </div>
      </div>

      {/* ── Bank + Key Metrics ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18 }}>
        <div style={{ background: "#0B2E2E", borderRadius: 10, padding: "14px 16px", color: "white" }}>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>Bancă selectată</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: bankColor, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
              <img src={bankLogo} alt={bankName} style={{ width: 32, height: 32, objectFit: "contain", padding: 3 }}
                onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{bankName}</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", marginTop: 1 }}>Dobândă fixă {capMonths < months ? `(${Math.round(capMonths/12)} ani)` : "toată durata"}: <strong style={{ color: "#C49A20" }}>{rate.toFixed(2)}%/an</strong></div>
            </div>
          </div>
        </div>

        <div style={{ background: "#F4F6FB", borderRadius: 10, padding: "14px 16px", border: "1px solid #E2E8F0" }}>
          <div style={{ fontSize: 9, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>Rată lunară estimativă</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#0B2E2E", lineHeight: 1 }}>{fmt(Math.round(monthly))}</div>
          <div style={{ fontSize: 10, color: "#64748B", marginTop: 4 }}>pe {months} luni ({Math.round(months/12)} ani) · DAE {dae.toFixed(2)}%</div>
        </div>
      </div>

      {/* ── Credit Summary Table ── */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#0B2E2E", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8, paddingBottom: 4, borderBottom: "1px solid #E2E8F0" }}>
          Rezumatul creditului
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
          <tbody>
            {[
              ...(isIp ? [
                ["Valoare imobil", fmt(Math.round(creditAmount + avansRON))],
                ["Avans achitat", fmt(Math.round(avansRON))],
              ] : []),
              ["Suma finanțată", fmt(Math.round(creditAmount))],
              ["Dobândă anuală (fixă)", `${rate.toFixed(2)}%/an`],
              ["DAE (Dobânda Anuală Efectivă)", `${dae.toFixed(2)}%`],
              ["Perioadă rambursare", `${months} luni (${Math.round(months/12)} ani)`],
              ["Perioadă dobândă fixă", `${capMonths} luni (${Math.round(capMonths/12)} ani)`],
              ["Rată lunară (principal + dobândă)", fmt(Math.round(monthly))],
              ["Total rambursat (rate)", fmt(Math.round(totalRambursat))],
              ["Din care dobândă totală", fmt(Math.round(totalDobanda))],
            ].map(([label, val], i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? "#F8FAFC" : "white" }}>
                <td style={{ padding: "5px 8px", color: "#475569" }}>{label}</td>
                <td style={{ padding: "5px 8px", fontWeight: 700, color: "#0B2E2E", textAlign: "right" }}>{val}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Repayment Chart — fixed period ── */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#0B2E2E", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4, paddingBottom: 4, borderBottom: "1px solid #E2E8F0" }}>
          Grafic rambursare — perioada dobânzii fixe ({Math.round(capMonths/12)} ani · {capMonths} luni)
        </div>
        <div style={{ fontSize: 9, color: "#94A3B8", marginBottom: 8 }}>
          Structura ratei lunare: capital rambursat (verde) vs. dobândă (portocaliu) · Sold rămas (linie albastră)
        </div>
        <div style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradCapital" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2E7D5B" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#2E7D5B" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="gradDobanda" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C49A20" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#C49A20" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="luna" tick={{ fontSize: 8, fill: "#94A3B8" }} tickLine={false} axisLine={false}
                label={{ value: "Luna", position: "insideBottom", offset: -2, fontSize: 8, fill: "#94A3B8" }} />
              <YAxis tick={{ fontSize: 8, fill: "#94A3B8" }} tickLine={false} axisLine={false}
                tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : String(v)} width={40} />
              <Tooltip
                formatter={(val: number, name: string) => [
                  fmt(val),
                  name === "capital" ? "Capital rambursat" : name === "dobanda" ? "Dobândă" : "Sold rămas",
                ]}
                contentStyle={{ fontSize: 9, border: "1px solid #E2E8F0", borderRadius: 6 }}
                labelFormatter={(l) => `Luna ${l}`}
              />
              <Legend
                formatter={(val) => val === "capital" ? "Capital" : val === "dobanda" ? "Dobândă" : "Sold rămas"}
                wrapperStyle={{ fontSize: 9 }}
              />
              <Area type="monotone" dataKey="capital" stackId="1" stroke="#2E7D5B" fill="url(#gradCapital)" strokeWidth={1.5} />
              <Area type="monotone" dataKey="dobanda" stackId="1" stroke="#C49A20" fill="url(#gradDobanda)" strokeWidth={1.5} />
              <Area type="monotone" dataKey="sold" stroke="#0B2E2E" fill="none" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── First 12 months amortization table ── */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#0B2E2E", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8, paddingBottom: 4, borderBottom: "1px solid #E2E8F0" }}>
          Primele 12 luni — structura ratei
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 9 }}>
          <thead>
            <tr style={{ background: "#0B2E2E", color: "white" }}>
              {["Luna", "Rată totală", "Capital", "Dobândă", "Sold rămas"].map(h => (
                <th key={h} style={{ padding: "5px 7px", textAlign: "right", fontWeight: 600, letterSpacing: "0.3px", fontSize: 8 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chartData.slice(0, 12).map((row, i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? "#F8FAFC" : "white" }}>
                <td style={{ padding: "4px 7px", color: "#475569", textAlign: "right" }}>{row.luna}</td>
                <td style={{ padding: "4px 7px", fontWeight: 700, color: "#0B2E2E", textAlign: "right" }}>{fmt(row.capital + row.dobanda)}</td>
                <td style={{ padding: "4px 7px", color: "#2E7D5B", fontWeight: 600, textAlign: "right" }}>{fmt(row.capital)}</td>
                <td style={{ padding: "4px 7px", color: "#C49A20", fontWeight: 600, textAlign: "right" }}>{fmt(row.dobanda)}</td>
                <td style={{ padding: "4px 7px", color: "#475569", textAlign: "right" }}>{fmt(row.sold)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Acquisition costs ── */}
      {isIp && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#0B2E2E", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8, paddingBottom: 4, borderBottom: "1px solid #E2E8F0" }}>
            Costuri totale achiziție (estimate)
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
            <tbody>
              {[
                ["Taxe notariale (est.)", fmt(Math.round(costNotariatRON))],
                ["Evaluare ANEVAR", fmt(costEvaluare)],
                ["Asigurare PAD — pe durata creditului", fmt(Math.round(totalPADDurataCredit))],
                ["Asigurare de viață — pe durata creditului", fmt(Math.round(totalViataCredit))],
                ["Comision analiză bancă", fmt(costAnalizaBanca)],
                ["Total rate de rambursat", fmt(Math.round(totalRambursat))],
              ].map(([label, val], i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? "#F8FAFC" : "white" }}>
                  <td style={{ padding: "5px 8px", color: "#475569" }}>{label}</td>
                  <td style={{ padding: "5px 8px", fontWeight: 600, color: "#0B2E2E", textAlign: "right" }}>{val}</td>
                </tr>
              ))}
              <tr style={{ background: "#0B2E2E", color: "white" }}>
                <td style={{ padding: "6px 8px", fontWeight: 700 }}>TOTAL COST COMPLET ESTIMAT</td>
                <td style={{ padding: "6px 8px", fontWeight: 800, textAlign: "right", fontSize: 12 }}>{fmt(Math.round(totalClientComplet))}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* ── Footer ── */}
      <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: 10, fontSize: 8, color: "#94A3B8", lineHeight: 1.5 }}>
        <strong style={{ color: "#64748B" }}>Disclaimer:</strong> Această simulare are caracter strict informativ și nu constituie o ofertă fermă de creditare. Valorile dobânzilor, DAE și costurilor asociate sunt estimative și pot diferi de condițiile finale ale băncii, în funcție de profilul de risc al clientului, politica internă a instituției creditoare și evoluția pieței. Costurile notariale, de evaluare și asigurările sunt estimări orientative. Condiții finale stabilite exclusiv de banca finanțatoare prin contract. FinExperts — broker credite autorizat, partener KIWI Finance · www.finexperts.ro · 0799 715 101
      </div>
    </div>
  );
}

export function BrokerCalculator() {
  const banks = useBanks();
  const [type, setType] = useState<"personal" | "ipotecar">("ipotecar");
  const isIp = type === "ipotecar";

  const [clientName, setClientName] = useState("");
  const [amount, setAmount] = useState(50000);
  const [avansPct, setAvansPct] = useState(15);
  const [months, setMonths] = useState(60);
  const [selectedBankId, setSelectedBankId] = useState<string | null>(null);

  const [costuriOpen, setCosturiOpen] = useState(true);
  const [costNotariatPct, setCostNotariatPct] = useState(1.5);
  const [costEvaluare, setCostEvaluare] = useState(650);
  const [costPAD, setCostPAD] = useState(150);
  const [costAsigurareViata, setCostAsigurareViata] = useState(800);
  const [costAnalizaBanca, setCostAnalizaBanca] = useState(500);

  const [brokerOpen, setBrokerOpen] = useState(false);
  const [comisionBrokerPct, setComisionBrokerPct] = useState(1.0);
  const [notaInterna, setNotaInterna] = useState("");

  const [shareSuccess, setShareSuccess] = useState(false);

  const handleTypeChange = (t: "personal" | "ipotecar") => {
    setType(t);
    setAmount(t === "ipotecar" ? 300000 : 50000);
    setMonths(t === "ipotecar" ? 360 : 60);
    setSelectedBankId(null);
  };

  const sortedBanks = useMemo(() =>
    [...banks].sort((a, b) =>
      type === "personal" ? a.ratePersonal - b.ratePersonal : a.rateIpotecar - b.rateIpotecar
    ), [type, banks]);

  const selectedBank = selectedBankId ? banks.find(b => b.id === selectedBankId) : null;
  const activeBank = selectedBank || sortedBanks[0];
  const activeRate = activeBank
    ? (type === "personal" ? activeBank.ratePersonal : activeBank.rateIpotecar)
    : (isIp ? +(IRCC + 1.70).toFixed(2) : 4.99);
  const activeDae = activeBank
    ? (type === "personal" ? activeBank.daePersonal : activeBank.daeIpotecar)
    : 0;
  const fixedPeriodMonths = activeBank?.fixedPeriodMonths ?? 36;

  const creditAmount = isIp ? amount * (1 - avansPct / 100) : amount;
  const avansRON = isIp ? amount * avansPct / 100 : 0;
  const monthly = calculateMonthlyPayment(creditAmount, activeRate, months);
  const totalRambursat = monthly * months;
  const totalDobanda = totalRambursat - creditAmount;

  const costNotariatRON = isIp ? amount * costNotariatPct / 100 : 0;
  const totalPADDurataCredit = isIp ? costPAD * (months / 12) : 0;
  const totalViataCredit = costAsigurareViata * (months / 12);
  const comisionBrokerRON = creditAmount * comisionBrokerPct / 100;
  const totalClientComplet =
    totalRambursat +
    (isIp ? costNotariatRON + costEvaluare : 0) +
    totalPADDurataCredit + totalViataCredit + costAnalizaBanca;
  const totalBrokerComplet = totalClientComplet + comisionBrokerRON;

  const handleShare = useCallback(() => {
    const params = new URLSearchParams({
      tip: type,
      suma: String(amount),
      luni: String(months),
      ...(isIp ? { avans: String(avansPct) } : {}),
    });
    const url = `${window.location.origin}/?${params.toString()}`;
    navigator.clipboard.writeText(url).then(() => {
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 2500);
    });
  }, [type, amount, months, avansPct, isIp]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  return (
    <div className="broker-calc-root">

      {/* ── PRINT VIEW (hidden on screen, shown on print) ── */}
      {activeBank && (
        <PrintView
          clientName={clientName}
          type={type}
          bankName={activeBank.name}
          bankLogo={activeBank.logo}
          bankInitials={activeBank.initials}
          bankColor={activeBank.color}
          rate={activeRate}
          dae={activeDae}
          creditAmount={creditAmount}
          avansRON={avansRON}
          months={months}
          monthly={monthly}
          totalRambursat={totalRambursat}
          totalDobanda={totalDobanda}
          fixedPeriodMonths={fixedPeriodMonths}
          costNotariatRON={costNotariatRON}
          costEvaluare={costEvaluare}
          costPAD={costPAD}
          costAsigurareViata={costAsigurareViata}
          costAnalizaBanca={costAnalizaBanca}
          totalPADDurataCredit={totalPADDurataCredit}
          totalViataCredit={totalViataCredit}
          totalClientComplet={totalClientComplet}
        />
      )}

      {/* ── TYPE + CLIENT INFO (screen only) ── */}
      <div className="flex flex-wrap items-center gap-3 mb-6 print:hidden">
        <div className="flex rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm">
          {(["ipotecar", "personal"] as const).map(t => (
            <button key={t} onClick={() => handleTypeChange(t)}
              className={`px-5 py-2.5 text-sm font-semibold transition-colors ${
                type === t ? "bg-[#0B2E2E] text-white" : "bg-white text-[#64748B] hover:bg-[#F5F7FA]"
              }`}>
              {t === "ipotecar" ? "Credit Ipotecar" : "Credit Personal"}
            </button>
          ))}
        </div>
        <input
          value={clientName}
          onChange={e => setClientName(e.target.value)}
          placeholder="Numele clientului (apare în PDF)"
          className="flex-1 min-w-[220px] border border-[#E2E8F0] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0B2E2E] bg-white shadow-sm"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 print:hidden">

        {/* ── LEFT ── */}
        <div className="space-y-5">

          {/* Calculator sliders */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
            <div className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider mb-5 flex items-center gap-2">
              <Calculator className="h-3.5 w-3.5" /> Parametri credit
            </div>

            <SliderInput
              label={isIp ? "Valoare imobil" : "Sumă dorită"}
              value={amount}
              min={isIp ? 30000 : 1000}
              max={isIp ? 2500000 : 250000}
              step={isIp ? 5000 : 1000}
              onChange={setAmount}
              format={v => formatRON(v)}
            />

            {isIp && (
              <div className="mb-5">
                <div className="flex justify-between items-center mb-1.5">
                  <div>
                    <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Avans</span>
                    <span className="text-[10px] text-[#94A3B8] ml-2">minim 15% (BNR)</span>
                  </div>
                  <span className="text-sm font-bold text-[#0B2E2E]">
                    {avansPct}% — {formatRON(Math.round(avansRON))}
                  </span>
                </div>
                <input type="range" min={15} max={80} step={1} value={avansPct}
                  onChange={e => setAvansPct(Number(e.target.value))}
                  className="w-full accent-[#0B2E2E] h-2 rounded-full" />
                <div className="flex justify-between text-[10px] text-[#94A3B8] mt-1.5">
                  <span>15%</span><span>80%</span>
                </div>
                <div className="mt-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-4 py-2.5 flex items-center justify-between">
                  <span className="text-xs text-[#1D4ED8] font-medium">Credit solicitat:</span>
                  <span className="text-sm font-bold text-[#0B2E2E]">{formatRON(Math.round(creditAmount))}</span>
                </div>
              </div>
            )}

            <SliderInput
              label="Perioadă rambursare"
              value={months}
              min={isIp ? 12 : 6}
              max={isIp ? 420 : 84}
              step={isIp ? 12 : 6}
              onChange={setMonths}
              format={v => `${v} luni (${Math.round(v / 12)} ani)`}
            />

            <div className="mt-1">
              <div className="text-[10px] text-[#94A3B8] uppercase tracking-wider mb-2 font-semibold">
                Selectează oferta bancară:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {sortedBanks.map(bank => {
                  const r = type === "personal" ? bank.ratePersonal : bank.rateIpotecar;
                  const isSelected =
                    selectedBankId === bank.id ||
                    (!selectedBankId && bank.id === sortedBanks[0].id);
                  return (
                    <button key={bank.id} onClick={() => setSelectedBankId(bank.id)}
                      title={`${bank.name}: ${r.toFixed(2)}%/an`}
                      className={`flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg border transition-colors ${
                        isSelected
                          ? "bg-[#0B2E2E] text-white border-[#0B2E2E]"
                          : "bg-white text-[#0B2E2E] border-[#E2E8F0] hover:border-[#0B2E2E] hover:bg-[#F4F6FB]"
                      }`}>
                      <img src={bank.logo} alt="" className="h-3 w-auto shrink-0"
                        style={{ maxWidth: 16 }}
                        onError={e => (e.target as HTMLImageElement).style.display = "none"} />
                      <span>{shortName(bank.name)}</span>
                      <span className={isSelected ? "text-[#C49A20]" : "text-[#94A3B8]"}>{r.toFixed(2)}%</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Acquisition costs */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
            <button onClick={() => setCosturiOpen(!costuriOpen)}
              className="w-full flex items-center justify-between px-6 py-4 hover:bg-[#F8FAFC] transition-colors">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#64748B]" />
                <span className="text-sm font-semibold text-[#0B2E2E]">Costuri totale achiziție</span>
                <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold ml-1">VIZIBIL PE PDF</span>
              </div>
              {costuriOpen
                ? <ChevronUp className="h-4 w-4 text-[#94A3B8]" />
                : <ChevronDown className="h-4 w-4 text-[#94A3B8]" />}
            </button>

            {costuriOpen && (
              <div className="px-6 pb-6 border-t border-[#F5F7FA]">
                <p className="text-xs text-[#64748B] mt-4 mb-5">
                  Aceste costuri sunt afișate clientului și incluse în simularea PDF.
                </p>
                <div className="space-y-4">
                  {isIp && (
                    <>
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                            Taxă notarială (% din val. imobil)
                          </label>
                          <span className="text-sm font-bold text-[#0B2E2E]">
                            {costNotariatPct.toFixed(1)}% = {formatRON(Math.round(costNotariatRON))}
                          </span>
                        </div>
                        <input type="range" min={0.5} max={3} step={0.1} value={costNotariatPct}
                          onChange={e => setCostNotariatPct(Number(e.target.value))}
                          className="w-full accent-[#0B2E2E]" />
                        <div className="flex justify-between text-[10px] text-[#94A3B8] mt-1">
                          <span>0.5%</span><span>3%</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider block mb-1.5">
                            Evaluare ANEVAR (RON)
                          </label>
                          <input type="number" value={costEvaluare}
                            onChange={e => setCostEvaluare(Number(e.target.value))}
                            className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0B2E2E]" />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider block mb-1.5">
                            Asigurare PAD (RON/an)
                          </label>
                          <input type="number" value={costPAD}
                            onChange={e => setCostPAD(Number(e.target.value))}
                            className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0B2E2E]" />
                        </div>
                      </div>
                    </>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider block mb-1.5">
                        Asig. viață (RON/an)
                      </label>
                      <input type="number" value={costAsigurareViata}
                        onChange={e => setCostAsigurareViata(Number(e.target.value))}
                        className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0B2E2E]" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider block mb-1.5">
                        Comision analiză bancă (RON)
                      </label>
                      <input type="number" value={costAnalizaBanca}
                        onChange={e => setCostAnalizaBanca(Number(e.target.value))}
                        className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0B2E2E]" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Broker-only section — hidden in PDF via print:hidden */}
          <div className="broker-only print:hidden bg-amber-50 border border-amber-200 rounded-2xl overflow-hidden shadow-sm">
            <button onClick={() => setBrokerOpen(!brokerOpen)}
              className="w-full flex items-center justify-between px-6 py-4 hover:bg-amber-100/60 transition-colors">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-600" />
                <span className="text-sm font-semibold text-amber-900">Câmpuri interne broker</span>
                <span className="flex items-center gap-1 text-[10px] bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full font-bold ml-1 uppercase">
                  <EyeOff className="h-2.5 w-2.5" /> Numai broker · Nu apare pe PDF
                </span>
              </div>
              {brokerOpen
                ? <ChevronUp className="h-4 w-4 text-amber-500" />
                : <ChevronDown className="h-4 w-4 text-amber-500" />}
            </button>
            {brokerOpen && (
              <div className="px-6 pb-6 border-t border-amber-200 pt-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-amber-700 uppercase tracking-wider block mb-1.5">
                      Comision intermediere (%)
                    </label>
                    <input type="number" value={comisionBrokerPct} step={0.1} min={0} max={5}
                      onChange={e => setComisionBrokerPct(Number(e.target.value))}
                      className="w-full border border-amber-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-amber-500 bg-white" />
                    <div className="text-xs text-amber-700 mt-1 font-semibold">
                      = {formatRON(Math.round(comisionBrokerRON))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-amber-700 uppercase tracking-wider block mb-1.5">
                      Total incl. comision broker
                    </label>
                    <div className="bg-amber-100 border border-amber-300 rounded-xl px-3 py-2 min-h-[38px] flex items-center">
                      <span className="text-sm font-bold text-amber-900">
                        {formatRON(Math.round(totalBrokerComplet))}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-amber-700 uppercase tracking-wider block mb-1.5">
                    Notă internă dosar
                  </label>
                  <textarea value={notaInterna} onChange={e => setNotaInterna(e.target.value)}
                    rows={2} placeholder="Note interne — nu apar în simularea pentru client..."
                    className="w-full border border-amber-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-amber-500 bg-white resize-none" />
                </div>
              </div>
            )}
          </div>

          {/* Bank comparison table */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-[#C49A20]" />
                <span className="text-sm font-semibold text-[#0B2E2E]">Comparație bănci partenere</span>
              </div>
              <span className="text-[10px] text-[#94A3B8]">{banks.length} bănci · sortate după dobândă</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                    <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">Bancă</th>
                    <th className="text-right px-4 py-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">Dobândă</th>
                    <th className="text-right px-4 py-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">DAE</th>
                    <th className="text-right px-4 py-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">Rată lunară</th>
                    <th className="text-right px-4 py-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">Total rambursat</th>
                    <th className="px-4 py-3 w-[90px]"></th>
                  </tr>
                </thead>
                <tbody>
                  {sortedBanks.map((bank, i) => {
                    const r = type === "personal" ? bank.ratePersonal : bank.rateIpotecar;
                    const dae = type === "personal" ? bank.daePersonal : bank.daeIpotecar;
                    const m = calculateMonthlyPayment(creditAmount, r, months);
                    const tot = m * months;
                    const isSelected =
                      selectedBankId === bank.id ||
                      (!selectedBankId && i === 0);
                    return (
                      <tr key={bank.id}
                        onClick={() => setSelectedBankId(bank.id)}
                        className={`border-b border-[#F5F7FA] cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[#0B2E2E]/5 border-l-4 border-l-[#0B2E2E]"
                            : "hover:bg-[#F8FAFC] border-l-4 border-l-transparent"
                        }`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {i === 0 && (
                              <span className="text-[9px] font-bold text-[#C49A20] bg-[#C49A20]/10 px-1.5 py-0.5 rounded whitespace-nowrap">
                                TOP
                              </span>
                            )}
                            <img src={bank.logo} alt="" className="h-5 w-auto shrink-0"
                              style={{ maxWidth: 20 }}
                              onError={e => (e.target as HTMLImageElement).style.display = "none"} />
                            <span className={`font-medium ${isSelected ? "font-bold text-[#0B2E2E]" : "text-[#334155]"}`}>
                              {shortName(bank.name)}
                            </span>
                          </div>
                        </td>
                        <td className="text-right px-4 py-3">
                          <span className={`font-bold ${i === 0 ? "text-green-600" : "text-[#0B2E2E]"}`}>
                            {r.toFixed(2)}%
                          </span>
                        </td>
                        <td className="text-right px-4 py-3 text-[#64748B] text-xs">{dae.toFixed(2)}%</td>
                        <td className="text-right px-4 py-3 font-semibold text-[#0B2E2E]">
                          {formatRON(Math.round(m))}
                        </td>
                        <td className="text-right px-4 py-3 text-[#64748B] text-xs">
                          {formatRON(Math.round(tot))}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {isSelected
                            ? <CheckCircle className="h-4 w-4 text-[#0B2E2E] ml-auto" />
                            : <button onClick={e => { e.stopPropagation(); setSelectedBankId(bank.id); }}
                                className="text-[10px] font-semibold text-[#64748B] hover:text-[#0B2E2E] px-2.5 py-1 border border-[#E2E8F0] rounded-lg hover:border-[#0B2E2E] transition-colors whitespace-nowrap">
                                Selectează
                              </button>
                          }
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ── RIGHT — summary card ── */}
        <div className="space-y-4">

          {/* Main result card */}
          <div className="bg-[#0B2E2E] rounded-2xl p-6 text-white">
            {clientName && (
              <div className="text-xs text-gray-400 mb-2">
                Simulare pentru <span className="text-[#C49A20] font-semibold">{clientName}</span>
              </div>
            )}
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Rată lunară estimativă
            </div>
            <div className="text-4xl font-bold mb-0.5">
              {formatRON(Math.round(monthly))}
            </div>
            <div className="text-sm text-gray-400 mb-5">
              pe lună · {months} luni · {Math.round(months / 12)} ani
            </div>

            {activeBank && (
              <div className="bg-white/8 rounded-xl p-4 mb-4">
                <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-3 font-semibold">
                  Ofertă selectată
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center overflow-hidden shrink-0"
                    style={{ backgroundColor: activeBank.color }}>
                    <img src={activeBank.logo} alt="" className="w-6 h-6 object-contain p-0.5"
                      onError={e => (e.target as HTMLImageElement).style.display = "none"} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{activeBank.name}</div>
                    {activeBank.badge && (
                      <div className="text-[9px] font-bold uppercase tracking-wider"
                        style={{ color: activeBank.badgeColor || "#C49A20" }}>
                        {activeBank.badge}
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-1.5">
                  {[
                    ["Dobândă", `${activeRate.toFixed(2)}%/an`],
                    ["DAE", `${activeDae.toFixed(2)}%`],
                    ["Perioadă fixă", `${fixedPeriodMonths} luni (${Math.round(fixedPeriodMonths/12)} ani)`],
                    ["Total rambursat (rate)", formatRON(Math.round(totalRambursat))],
                    ["Din care dobândă", formatRON(Math.round(totalDobanda))],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between text-xs">
                      <span className="text-gray-400">{label}</span>
                      <span className="text-white font-semibold">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isIp && (
              <div className="bg-white/8 rounded-xl p-4 mb-4">
                <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-3 font-semibold">
                  Costuri achiziție (vizibil PDF)
                </div>
                <div className="space-y-1.5">
                  {[
                    ["Notariat", formatRON(Math.round(costNotariatRON))],
                    ["Evaluare", formatRON(costEvaluare)],
                    ["Asigurări (durată credit)", formatRON(Math.round(totalPADDurataCredit + totalViataCredit))],
                    ["Comision analiză bancă", formatRON(costAnalizaBanca)],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between text-xs">
                      <span className="text-gray-400">{label}</span>
                      <span className="text-white font-semibold">{val}</span>
                    </div>
                  ))}
                  <div className="border-t border-white/10 pt-2 flex justify-between text-sm">
                    <span className="text-[#C49A20] font-semibold">Total complet</span>
                    <span className="text-[#C49A20] font-bold">{formatRON(Math.round(totalClientComplet))}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Broker-only — screen only */}
            <div className="broker-only print:hidden bg-amber-900/30 border border-amber-600/30 rounded-xl p-4 mb-4">
              <div className="flex items-center gap-1.5 mb-2">
                <EyeOff className="h-3 w-3 text-amber-400" />
                <span className="text-[9px] text-amber-400 font-bold uppercase tracking-wider">Intern broker</span>
              </div>
              <div className="space-y-1.5">
                {[
                  ["Comision broker", formatRON(Math.round(comisionBrokerRON))],
                  ["Total cu comision", formatRON(Math.round(totalBrokerComplet))],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between text-xs">
                    <span className="text-amber-300/70">{label}</span>
                    <span className="text-amber-200 font-bold">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2">
              <button onClick={handlePrint}
                className="w-full bg-[#C49A20] hover:bg-[#B08A1A] text-[#0B2E2E] font-bold text-sm py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                <Download className="h-4 w-4" />
                Generează PDF simulare
              </button>
              <button onClick={handleShare}
                className="w-full bg-white/10 hover:bg-white/15 text-white text-sm py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
                {shareSuccess
                  ? <><CheckCircle className="h-4 w-4 text-green-400" /> Link copiat!</>
                  : <><Share2 className="h-4 w-4" /> Copiază link calculator</>}
              </button>
            </div>
          </div>

          {/* PDF info card */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
            <div className="text-xs font-bold text-blue-800 mb-2 flex items-center gap-1.5">
              <Download className="h-3.5 w-3.5" /> Ce conține PDF-ul?
            </div>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>✓ Antet profesional cu branding FinExperts</li>
              <li>✓ Oferta băncii selectate (dobândă, DAE, rată)</li>
              <li>✓ Grafic rambursare — perioada dobânzii fixe</li>
              <li>✓ Tabel primele 12 luni (capital + dobândă)</li>
              {isIp && <li>✓ Costuri achiziție detaliate</li>}
              <li className="text-red-600 font-semibold">✗ Fără comision broker sau note interne</li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
}
