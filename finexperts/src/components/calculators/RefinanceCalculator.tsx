import { useState, useMemo } from "react";
import { Link } from "wouter";
import { formatRON } from "@/lib/data";
import { Sparkles, ArrowRight } from "lucide-react";
import { SliderInput } from "./CreditCalculator";

function calcMonthly(p: number, r: number, n: number) {
  const m = r / 12 / 100;
  if (m === 0) return p / n;
  return p * m * Math.pow(1 + m, n) / (Math.pow(1 + m, n) - 1);
}

export function RefinanceCalculator() {
  const [sold, setSold] = useState(80000);
  const [dobCurenta, setDobCurenta] = useState(9.50);
  const [luniRamase, setLuniRamase] = useState(48);
  const [comision, setComision] = useState(1.00);
  const [dobNoua, setDobNoua] = useState(5.55);
  const [perioadaNoua, setPerioadaNoua] = useState(48);
  const [taxaAnaliza, setTaxaAnaliza] = useState(500);

  const r = useMemo(() => {
    const rataActuala = calcMonthly(sold, dobCurenta, luniRamase);
    const comisionVal = sold * (comision / 100);
    const principalNou = sold + comisionVal + taxaAnaliza;
    const rataNoua = calcMonthly(principalNou, dobNoua, perioadaNoua);
    const totalCurent = rataActuala * luniRamase;
    const totalNou = rataNoua * perioadaNoua;
    const economiePerLuna = rataActuala - rataNoua;
    const economieTotal = totalCurent - totalNou;
    const recuperare = economiePerLuna > 0 ? (comisionVal + taxaAnaliza) / economiePerLuna : Infinity;
    return { rataActuala, rataNoua, comisionVal, principalNou, totalCurent, totalNou, economiePerLuna, economieTotal, recuperare };
  }, [sold, dobCurenta, luniRamase, comision, dobNoua, perioadaNoua, taxaAnaliza]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px]">
      <div className="border-r border-[#E2E8F0]">
        <div className="p-6 lg:p-8 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1 h-5 bg-[#C49A20] rounded-full" />
            <span className="text-xs font-bold text-[#0B2E2E] uppercase tracking-wider">Creditul actual</span>
          </div>
          <p className="text-xs text-[#64748B] mb-5 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-[#C49A20]" />Click pe cifre pentru valori manuale
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <SliderInput label="Sold rămas (RON)" value={sold} min={5000} max={500000} step={5000} onChange={setSold} format={formatRON} />
            <SliderInput label="Dobândă curentă (%)" value={dobCurenta} min={3} max={20} step={0.01}
              onChange={v => setDobCurenta(Math.round(v * 100) / 100)} format={v => `${v.toFixed(2)}%`} />
            <SliderInput label="Luni rămase" value={luniRamase} min={3} max={360} step={1} onChange={setLuniRamase} format={v => `${v} luni`} />
            <SliderInput label="Comision rambursare anticipată (%)" value={comision} min={0} max={3} step={0.01}
              onChange={v => setComision(Math.round(v * 100) / 100)} format={v => `${v.toFixed(2)}%`} />
          </div>
        </div>
        <div className="p-6 lg:p-8">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-1 h-5 bg-[#2E7D5B] rounded-full" />
            <span className="text-xs font-bold text-[#0B2E2E] uppercase tracking-wider">Oferta nouă</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <SliderInput label="Dobândă nouă (%)" value={dobNoua} min={3} max={18} step={0.01}
              onChange={v => setDobNoua(Math.round(v * 100) / 100)} format={v => `${v.toFixed(2)}%`} />
            <SliderInput label="Perioadă nouă (luni)" value={perioadaNoua} min={6} max={360} step={6} onChange={setPerioadaNoua} format={v => `${v} luni`} />
            <SliderInput label="Taxă analiză (RON)" value={taxaAnaliza} min={0} max={5000} step={100} onChange={setTaxaAnaliza} format={formatRON} />
          </div>
        </div>
      </div>
      <div className="bg-[#0B2E2E] p-6 lg:p-8 flex flex-col rounded-b-xl lg:rounded-b-none lg:rounded-r-xl">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-4 w-4 text-[#C49A20]" />
          <span className="text-xs font-semibold text-[#C49A20] uppercase tracking-wider">Rezultat refinanțare</span>
        </div>
        <div className="text-xs text-gray-400 mb-1">Economie totală</div>
        <div className={`text-5xl font-bold mb-4 ${r.economieTotal >= 0 ? "text-white" : "text-[#C4432F]"}`}>
          {r.economieTotal < 0 && <span className="text-2xl mr-1">-</span>}
          {formatRON(Math.round(Math.abs(r.economieTotal)))}
        </div>
        <div className="grid grid-cols-2 gap-3 mb-5 pb-5 border-b border-white/10">
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Economie / lună</div>
            <div className={`text-xl font-bold ${r.economiePerLuna >= 0 ? "text-[#4ade80]" : "text-[#C4432F]"}`}>
              {r.economiePerLuna < 0 && "-"}{formatRON(Math.round(Math.abs(r.economiePerLuna)))}
            </div>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Recuperare costuri</div>
            <div className="text-xl font-bold text-white">{isFinite(r.recuperare) ? `${r.recuperare.toFixed(1)} luni` : "—"}</div>
          </div>
        </div>
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Comparație rate</div>
        <div className="space-y-2 flex-1">
          {[
            { label: "Rată actuală", val: formatRON(Math.round(r.rataActuala)), green: false },
            { label: "Rată nouă", val: formatRON(Math.round(r.rataNoua)), green: true },
            { label: "Comision rambursare", val: formatRON(Math.round(r.comisionVal)), green: false },
            { label: "Total rămas curent", val: formatRON(Math.round(r.totalCurent)), green: false },
            { label: "Total nou", val: formatRON(Math.round(r.totalNou)), green: r.totalNou < r.totalCurent },
          ].map(row => (
            <div key={row.label} className="flex justify-between py-1">
              <span className="text-xs text-gray-400">{row.label}</span>
              <span className={`text-xs font-semibold ${row.green ? "text-[#4ade80]" : "text-white"}`}>{row.val}</span>
            </div>
          ))}
        </div>
        <Link href="/aplica" className="mt-5 block">
          <button className="w-full bg-[#C49A20] hover:bg-[#b09255] text-[#0B2E2E] font-semibold text-sm py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
            Vreau să refinanțez <Sparkles className="h-4 w-4" />
          </button>
        </Link>
      </div>
    </div>
  );
}
