import { useState } from "react";
import { Home, Activity, Plane, Heart, Shield, ArrowRight, CheckCircle, X, Car, Phone } from "lucide-react";
import { BROKERS, getBroker, getStoredBrokerId, CC_EMAIL, buildInsuranceMailto } from "@/lib/brokers";
import { useStore } from "@/lib/store-hooks";

type InsuranceExtra = { key: string; label: string; placeholder: string };

const insurances = [
  {
    id: "locuinta",
    title: "Asigurare Locuință",
    subtitle: "PAD + Facultativă",
    tag: "Obligatoriu",
    tagColor: "bg-red-50 text-red-600",
    icon: Home,
    iconBg: "#0B2E2E",
    priceFrom: 50,
    priceNote: "RON/an",
    benefits: ["PAD Tip B (zidărie nearsă) — 50 RON/an · PAD Tip A — 130 RON/an", "Facultativă apartament: 150 – 400 RON/an (incendiu, furt, apă)", "Răspundere civilă față de vecini inclusă"],
    highlight: "PAD Tip B: 50 RON/an (acoperire 50.000 RON) · PAD Tip A: 130 RON/an (acoperire 100.000 RON) · Facultativă apartament: de la 150 RON/an",
    covers: [
      "PAD — cutremure, inundații, alunecări de teren",
      "Incendiu, explozie și fulgere",
      "Furt și vandalism",
      "Daune produse de apă (conducte, infiltrații)",
      "Răspundere civilă față de terți",
    ],
    providers: ["Allianz", "Groupama", "Omniasig", "Asirom"],
    extraFields: [
      { key: "address", label: "Adresa proprietății", placeholder: "Str., Nr., Bl., Ap., Localitate" },
      { key: "year", label: "Anul construcției", placeholder: "ex: 1990" },
      { key: "surface", label: "Suprafața utilă (mp)", placeholder: "ex: 75 mp" },
    ] as InsuranceExtra[],
  },
  {
    id: "rca",
    title: "RCA Auto",
    subtitle: "Răspundere Civilă Auto",
    tag: "Obligatoriu",
    tagColor: "bg-red-50 text-red-600",
    icon: Activity,
    iconBg: "#C49A20",
    priceFrom: 700,
    priceNote: "RON/an",
    benefits: ["Daune materiale terți — nelimitat", "Vătămări corporale complete", "Asistență rutieră 24/7"],
    highlight: "Tarif real mai 2026: 700 – 1.500 RON/an (90% din polițe sub 2.000 RON) — comparăm toți asigurătorii autorizați ASF",
    covers: [
      "Daune materiale terți — acoperire nelimitată",
      "Vătămări corporale — cheltuieli medicale",
      "Pierderea capacității de muncă a terților",
      "Asistență juridică inclusă",
      "Asistență rutieră 24/7",
    ],
    providers: ["Allianz Tiriac", "GRAWE", "Groupama", "Omniasig", "Generali"],
    extraFields: [
      { key: "carMake", label: "Marca și modelul", placeholder: "ex: Dacia Logan 1.5 dCi 2019" },
      { key: "plate", label: "Număr înmatriculare", placeholder: "ex: B 123 XYZ" },
      { key: "drivingHistory", label: "Ani fără daune", placeholder: "ex: 5 ani fără daune" },
    ] as InsuranceExtra[],
  },
  {
    id: "casco",
    title: "CASCO Auto",
    subtitle: "Protecție completă indiferent de culpă",
    tag: "Recomandat",
    tagColor: "bg-blue-50 text-blue-600",
    icon: Car,
    iconBg: "#64748B",
    priceFrom: 1500,
    priceNote: "RON/an",
    benefits: ["Coliziune și răsturnare — orice culpă", "Furt, fenomene naturale, vandalism", "Mașină de înlocuire inclusă"],
    highlight: "Tarif 3–6% din valoarea mașinii/an · Mașină 10.000€: 1.500–2.500 RON · Mașină 20.000€: 3.000–5.500 RON",
    covers: [
      "Coliziune și răsturnare — indiferent de culpă",
      "Furt total sau parțial al vehiculului",
      "Fenomene naturale (grindină, inundații)",
      "Vandalism și incendiu",
      "Asistență la drum 24/7 și mașină de înlocuire",
    ],
    providers: ["Allianz Tiriac", "Generali", "Groupama", "Omniasig"],
    extraFields: [
      { key: "carMake", label: "Marca și modelul", placeholder: "ex: VW Golf 1.6 TDI 2021" },
      { key: "carValue", label: "Valoarea vehiculului (RON)", placeholder: "ex: 55.000 RON" },
      { key: "plate", label: "Număr înmatriculare", placeholder: "ex: B 456 ABC" },
    ] as InsuranceExtra[],
  },
  {
    id: "calatorie",
    title: "Asigurare Călătorie",
    subtitle: "Urgențe medicale internaționale",
    tag: "Popular",
    tagColor: "bg-amber-50 text-amber-600",
    icon: Plane,
    iconBg: "#0EA5E9",
    priceFrom: 28,
    priceNote: "RON/călătorie",
    benefits: ["Urgențe medicale — cheltuieli nelimitate", "Anulare zbor și pierdere bagaje", "Transport medical și repatriere"],
    highlight: "Abonament anual Europa nelimitat de la 165 RON (mai 2026) — ideal pentru călători frecvenți",
    covers: [
      "Urgențe medicale internaționale",
      "Transport medical de urgență și repatriere",
      "Anulare și întârziere zbor",
      "Pierdere, furt sau deteriorare bagaje",
      "Asistență juridică și căutare-salvare",
    ],
    providers: ["Allianz Travel", "Groupama", "Generali", "AXA"],
    extraFields: [
      { key: "destination", label: "Destinație / Zonă", placeholder: "ex: Europa, SUA-Canada, Worldwide" },
      { key: "travelDates", label: "Perioada estimată", placeholder: "ex: 10–25 august 2026" },
      { key: "travelers", label: "Număr și vârstă călători", placeholder: "ex: 2 adulți 35 ani, 1 copil 8 ani" },
    ] as InsuranceExtra[],
  },
  {
    id: "viata",
    title: "Asigurare de Viață",
    subtitle: "Protecție financiară pentru familie",
    tag: "Credit ipotecar",
    tagColor: "bg-purple-50 text-purple-600",
    icon: Heart,
    iconBg: "#E11D48",
    priceFrom: 720,
    priceNote: "RON/an",
    benefits: ["Deces din orice cauză — sumă integrală", "Invaliditate permanentă totală/parțială", "Cesionare bancă pentru credit ipotecar"],
    highlight: "Obligatorie pentru credit ipotecar — negociem grupat cu dosarul. Prețuri mai 2026: de la 720 RON/an (35 ani, nefumător)",
    covers: [
      "Deces din orice cauză — sumă asigurată integrală",
      "Invaliditate permanentă totală sau parțială",
      "Boli grave critice (opțional)",
      "Componentă de economisire Unit-Linked (opțional)",
      "Cesionare bancă pentru credit ipotecar",
    ],
    providers: ["Allianz Life", "Generali", "Asirom VIG", "NN Insurance"],
    extraFields: [
      { key: "age", label: "Vârsta asiguratului", placeholder: "ex: 35 ani" },
      { key: "coverage", label: "Suma asigurată (RON)", placeholder: "ex: 250.000 RON" },
      { key: "smoker", label: "Fumător?", placeholder: "Da / Nu" },
    ] as InsuranceExtra[],
  },
  {
    id: "sanatate",
    title: "Sănătate Privată",
    subtitle: "Acces instant la clinici partenere",
    tag: "Fără așteptare",
    tagColor: "bg-emerald-50 text-emerald-600",
    icon: Shield,
    iconBg: "#059669",
    priceFrom: 1260,
    priceNote: "RON/an",
    benefits: ["Consultații specialiști fără bilet trimitere", "Analize, CT, RMN incluse", "Urgențe în rețeaua parteneră"],
    highlight: "Medicover StartUp: 1.260 RON/an · Regina Maria Clasic: 1.500 RON/an · MedLife Smart: 1.320 RON/an (mai 2026)",
    covers: [
      "Consultații specialiști nelimitate",
      "Analize și investigații paraclinice",
      "Urgențe medicale în rețeaua parteneră",
      "Prevenție și medicina muncii",
      "Stomatologie și spitalizare (plan premium)",
    ],
    providers: ["Medicover", "Regina Maria", "MedLife", "Sanador"],
    extraFields: [
      { key: "age", label: "Vârsta asiguratului", placeholder: "ex: 40 ani" },
      { key: "members", label: "Individual sau familie?", placeholder: "ex: Individual / Familie 2+1" },
      { key: "clinic", label: "Clinică preferată (opțional)", placeholder: "ex: Medicover, Regina Maria" },
    ] as InsuranceExtra[],
  },
];

type FormData = {
  name: string;
  phone: string;
  email: string;
  message: string;
  [key: string]: string;
};

export default function InsurancePage() {
  const [selectedIns, setSelectedIns] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<FormData>({ name: "", phone: "", email: "", message: "" });
  const [selectedBrokerId, setSelectedBrokerId] = useState(() => getStoredBrokerId());
  const { insuranceOffers } = useStore();

  // Merge static insurance data with editable fields from store
  const mergedInsurances = insurances.map(ins => {
    const storeOffer = insuranceOffers.find(o => o.id === ins.id);
    if (!storeOffer) return ins;
    return {
      ...ins,
      tag: storeOffer.tag,
      tagColor: storeOffer.tagColor,
      priceFrom: storeOffer.priceFrom,
      priceNote: storeOffer.priceNote,
      highlight: storeOffer.highlight,
      benefits: storeOffer.benefits,
      providers: storeOffer.providers,
    };
  });

  const selected = mergedInsurances.find(i => i.id === selectedIns);
  const selectedBroker = getBroker(selectedBrokerId);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const insLabel = selected?.title ?? selectedIns ?? "Asigurare";
    const subject = `Cerere asigurare FinExperts — ${insLabel}`;
    const extraLines = selected?.extraFields
      .map(f => `${f.label}: ${form[f.key] || "—"}`)
      .join("\n") ?? "";
    const body = [
      `Cerere asigurare FinExperts`,
      ``,
      `Tip asigurare: ${insLabel}`,
      `Nume: ${form.name}`,
      `Telefon: ${form.phone}`,
      `Email client: ${form.email || "—"}`,
      extraLines ? `\n${extraLines}` : "",
      form.message ? `\nDetalii suplimentare: ${form.message}` : "",
      ``,
      `Broker solicitat: ${selectedBroker.name}`,
      `---`,
      `Trimis prin formularul de asigurare FinExperts`,
    ].filter(l => l !== undefined).join("\n");

    const mailto = buildInsuranceMailto(selectedBroker.email, CC_EMAIL, subject, body);
    window.location.href = mailto;
    setSubmitted(true);
  }

  function handleClose() {
    setSelectedIns(null);
    setSubmitted(false);
    setForm({ name: "", phone: "", email: "", message: "" });
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB]">
      <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14">

        {/* Header */}
        <div className="mb-10 sm:mb-12">
          <div className="text-xs font-semibold text-[#C49A20] uppercase tracking-widest mb-3">Asigurări</div>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#0B2E2E] leading-tight mb-4">
            Protecție completă,<br />
            <span className="text-[#C49A20]">consultanță gratuită.</span>
          </h1>
          <p className="text-[#64748B] text-sm sm:text-base max-w-lg leading-relaxed">
            Comparăm toate societățile autorizate ASF și îți oferim cea mai bună ofertă în 24h — fără costuri ascunse.
          </p>
        </div>

        {/* Trust bar */}
        <div className="flex flex-wrap gap-6 mb-10 pb-10 border-b border-[#E2E8F0]">
          {[
            { label: "Autorizat ASF", sub: "Broker de asigurare" },
            { label: "Ofertă în 24h", sub: "Răspuns garantat" },
            { label: "100% Gratuit", sub: "Fără comisioane" },
            { label: "6 tipuri", sub: "de asigurări disponibile" },
          ].map(t => (
            <div key={t.label} className="flex items-center gap-2.5">
              <div className="w-1.5 h-8 bg-[#C49A20] rounded-full" />
              <div>
                <div className="text-sm font-bold text-[#0B2E2E]">{t.label}</div>
                <div className="text-xs text-[#94A3B8]">{t.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Grid cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-14">
          {mergedInsurances.map((ins) => {
            const Icon = ins.icon;
            const isActive = selectedIns === ins.id;
            return (
              <div
                key={ins.id}
                data-testid={`insurance-card-${ins.id}`}
                className={`bg-white rounded-2xl p-6 flex flex-col transition-all duration-200 cursor-default ${isActive ? "ring-2 ring-[#059669] shadow-lg" : "border border-[#E2E8F0] hover:shadow-md hover:border-[#0B2E2E]/20"}`}
              >
                {/* Top row */}
                <div className="flex items-center justify-between mb-5">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: ins.iconBg }}
                  >
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${ins.tagColor}`}>
                    {ins.tag}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-bold text-[#0B2E2E] text-lg leading-snug mb-0.5">{ins.title}</h3>
                <p className="text-xs text-[#94A3B8] mb-4">{ins.subtitle}</p>

                {/* Benefits */}
                <ul className="space-y-2 flex-1 mb-5">
                  {ins.benefits.map(b => (
                    <li key={b} className="flex items-start gap-2 text-sm text-[#475569]">
                      <CheckCircle className="h-4 w-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                {/* Footer */}
                <div className="border-t border-[#F1F5F9] pt-4 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-[#94A3B8] uppercase tracking-wider font-semibold">De la</div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xl font-bold text-[#0B2E2E]">{ins.priceFrom.toLocaleString("ro-RO")}</span>
                      <span className="text-xs text-[#94A3B8]">{ins.priceNote}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedIns(ins.id);
                      setSubmitted(false);
                      setTimeout(() => document.getElementById("formular-asigurare")?.scrollIntoView({ behavior: "smooth" }), 50);
                    }}
                    className={`flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors ${isActive ? "bg-[#059669] text-white" : "bg-[#0B2E2E] hover:bg-[#059669] text-white"}`}
                  >
                    Solicită
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Inline apply form */}
        <div id="formular-asigurare" className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2">

            {/* Left panel */}
            <div className="bg-[#0B2E2E] p-8 sm:p-10 text-white flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-bold text-[#C49A20] uppercase tracking-widest mb-5">Solicită ofertă</div>
                {selected ? (
                  <>
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                      style={{ backgroundColor: selected.iconBg === "#0B2E2E" ? "#1a4a4a" : selected.iconBg }}
                    >
                      <selected.icon className="h-6 w-6 text-white" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold mb-1 leading-tight">{selected.title}</h2>
                    <p className="text-[#C49A20] text-sm font-medium mb-6">{selected.subtitle}</p>
                    <div className="space-y-2.5 mb-6">
                      {selected.covers.slice(0, 4).map(c => (
                        <div key={c} className="flex items-start gap-3">
                          <CheckCircle className="h-4 w-4 text-[#059669] shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-300">{c}</span>
                        </div>
                      ))}
                    </div>
                    <div className="bg-white/8 rounded-xl px-4 py-3 border border-white/10">
                      <div className="text-[10px] text-[#C49A20] font-bold uppercase tracking-wider mb-1">De reținut</div>
                      <div className="text-[13px] text-gray-300 leading-snug">{selected.highlight}</div>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="text-2xl sm:text-3xl font-bold mb-3 leading-tight">
                      Ofertă în 24h,<br />
                      <span className="text-[#C49A20]">100% gratuit.</span>
                    </h2>
                    <p className="text-gray-400 text-sm leading-relaxed mb-8">
                      Selectează tipul de asigurare sau completează formularul — un consultant te va contacta cu cea mai bună ofertă disponibilă.
                    </p>
                    <div className="space-y-3">
                      {[
                        "Comparăm toți asigurătorii autorizați ASF",
                        "Ofertă personalizată în maximum 24h",
                        "Consultanță gratuită end-to-end",
                        "Fără obligații la cererea ofertei",
                      ].map(item => (
                        <div key={item} className="flex items-center gap-3">
                          <CheckCircle className="h-4 w-4 text-[#059669] shrink-0" />
                          <span className="text-sm text-gray-300">{item}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <div className="mt-10 pt-6 border-t border-white/10">
                <p className="text-xs text-gray-500">Partener oficial KIWI Finance · Autorizat ASF · ARBC</p>
              </div>
            </div>

            {/* Right form */}
            <div className="p-8 sm:p-10">
              {submitted ? (
                <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-[#D1FAE5] flex items-center justify-center mb-4">
                    <CheckCircle className="h-8 w-8 text-[#059669]" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0B2E2E] mb-2">Cerere trimisă!</h3>
                  <p className="text-[#64748B] text-sm mb-6 max-w-xs">
                    {selectedBroker.name} te va contacta în cel mult 24h cu oferta personalizată.
                  </p>
                  <div className="flex items-center gap-2.5 bg-[#F4F6FB] rounded-xl px-4 py-3 mb-6">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                      style={{ backgroundColor: selectedBroker.color }}
                    >{selectedBroker.avatar}</div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-[#0B2E2E]">{selectedBroker.name}</div>
                      <div className="text-xs text-[#64748B]">{selectedBroker.phone}</div>
                    </div>
                    <a href={`tel:${selectedBroker.phone.replace(/\s/g, "")}`} className="ml-auto">
                      <div className="w-8 h-8 rounded-full bg-[#0B2E2E] flex items-center justify-center">
                        <Phone className="h-3.5 w-3.5 text-white" />
                      </div>
                    </a>
                  </div>
                  <button
                    onClick={handleClose}
                    className="text-sm font-medium text-[#64748B] hover:text-[#0B2E2E] transition-colors flex items-center gap-1.5"
                  >
                    <X className="h-4 w-4" /> Închide
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-[#0B2E2E] mb-1">
                      {selected ? selected.title : "Solicită ofertă"}
                    </h3>
                    <p className="text-sm text-[#64748B]">
                      {selected ? "Completează datele și te contactăm în 24h." : "Alege tipul de asigurare și completează datele."}
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Tip asigurare */}
                    <div>
                      <label className="block text-xs font-semibold text-[#0B2E2E] uppercase tracking-wider mb-1.5">Tip asigurare *</label>
                      <select
                        required
                        value={selectedIns || ""}
                        onChange={e => setSelectedIns(e.target.value)}
                        className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-sm text-[#0B2E2E] focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669] bg-white"
                      >
                        <option value="">Selectează tipul de asigurare</option>
                        {mergedInsurances.map(i => (
                          <option key={i.id} value={i.id}>{i.title}</option>
                        ))}
                      </select>
                    </div>

                    {/* Nume + Telefon */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#0B2E2E] uppercase tracking-wider mb-1.5">Nume *</label>
                        <input
                          type="text"
                          required
                          placeholder="Ion Popescu"
                          value={form.name}
                          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0B2E2E] uppercase tracking-wider mb-1.5">Telefon *</label>
                        <input
                          type="tel"
                          required
                          placeholder="07XX XXX XXX"
                          value={form.phone}
                          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                          className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669]"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-semibold text-[#0B2E2E] uppercase tracking-wider mb-1.5">Email</label>
                      <input
                        type="email"
                        placeholder="email@exemplu.ro"
                        value={form.email}
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                        className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669]"
                      />
                    </div>

                    {/* Extra fields */}
                    {selected?.extraFields.map(field => (
                      <div key={field.key}>
                        <label className="block text-xs font-semibold text-[#0B2E2E] uppercase tracking-wider mb-1.5">{field.label}</label>
                        <input
                          type="text"
                          placeholder={field.placeholder}
                          value={form[field.key] || ""}
                          onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                          className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669]"
                        />
                      </div>
                    ))}

                    {/* Detalii */}
                    <div>
                      <label className="block text-xs font-semibold text-[#0B2E2E] uppercase tracking-wider mb-1.5">Detalii suplimentare</label>
                      <textarea
                        rows={2}
                        placeholder="Orice informație suplimentară..."
                        value={form.message}
                        onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                        className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669] resize-none"
                      />
                    </div>

                    {/* Broker selector */}
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
                      <div className="px-3 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0]">
                        <span className="text-xs font-semibold text-[#0B2E2E] uppercase tracking-wider">Brokerul tău</span>
                        <span className="text-[10px] text-[#94A3B8] ml-2">— alege cine îți gestionează cererea</span>
                      </div>
                      <div className="divide-y divide-[#F1F5F9]">
                        {BROKERS.map(b => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setSelectedBrokerId(b.id)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${selectedBrokerId === b.id ? "bg-[#F0FDF4]" : "hover:bg-[#F8FAFC]"}`}
                          >
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0"
                              style={{ backgroundColor: b.color }}
                            >{b.avatar}</div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-semibold text-[#0B2E2E] leading-tight">{b.name}</div>
                              <div className="text-[10px] text-[#64748B]">{b.role}</div>
                            </div>
                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${selectedBrokerId === b.id ? "border-[#059669] bg-[#059669]" : "border-[#CBD5E1]"}`}>
                              {selectedBrokerId === b.id && <CheckCircle className="h-2.5 w-2.5 text-white" />}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#059669] hover:bg-[#047857] active:bg-[#065F46] text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm text-[15px]"
                    >
                      Trimite cererea
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <p className="text-xs text-[#94A3B8] text-center">
                      Consultanță 100% gratuită · Fără obligații
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
