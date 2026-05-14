import { useState, ReactNode, useEffect } from "react";
import { banks as initialBanks } from "./data";
import { StoreContext, DEFAULT_SETTINGS } from "./store-context";
import type {
  Application,
  ApplicationNote,
  InsuranceRequest,
  InsuranceOffer,
  Guide,
  SiteSettings,
} from "./store-types";

export type { Application, ApplicationNote, InsuranceRequest, InsuranceOffer, Guide, SiteSettings };
export type { Bank } from "./data";

const initialApplications: Application[] = [
  { id: "APP001", name: "Ion Popescu", email: "ion@exemplu.ro", phone: "0722 111 222", type: "ipotecar", amount: 200000, bank: "BRD", status: "approved", date: "01 mai 2026", message: "Credit imobiliar pentru apartament 3 camere", brokerId: "alexandra-achim", notes: [{ text: "Client verificat BNR OK. Dosar complet.", author: "Alexandra Achim", ts: 1746000000000 }] },
  { id: "APP002", name: "Maria Ionescu", email: "maria@exemplu.ro", phone: "0733 222 333", type: "personal", amount: 30000, bank: "BCR", status: "in_review", date: "28 apr 2026", message: "Credit nevoi personale renovare", brokerId: "cristina-coman", notes: [] },
  { id: "APP003", name: "Andrei Dumitrescu", email: "andrei@exemplu.ro", phone: "0744 333 444", type: "refinantare", amount: 80000, bank: "Intesa Sanpaolo Bank", status: "contacted", date: "25 apr 2026", brokerId: "tudor-mihai", notes: [{ text: "Contact telefonic reușit. Programare luni 13:00.", author: "Tudor Mihai", ts: 1745800000000 }] },
  { id: "APP004", name: "Elena Constantin", email: "elena@exemplu.ro", phone: "0755 444 555", type: "personal", amount: 15000, bank: "Raiffeisen Bank", status: "pending", date: "22 apr 2026", brokerId: "ana-maria-erji", notes: [] },
  { id: "APP005", name: "Mihai Georgescu", email: "mihai@exemplu.ro", phone: "0766 555 666", type: "ipotecar", amount: 350000, bank: "BRD", status: "rejected", date: "18 apr 2026", message: "DTI depășit", brokerId: "alexandra-achim", notes: [{ text: "Respins — DTI 47%. Sugestie: codebitator.", author: "Alexandra Achim", ts: 1745600000000 }] },
  { id: "APP006", name: "Radu Stoian", email: "radu.s@exemplu.ro", phone: "0788 666 777", type: "ipotecar", amount: 280000, bank: "Raiffeisen Bank", status: "in_review", date: "15 apr 2026", brokerId: "cristina-coman", notes: [] },
  { id: "APP007", name: "Alina Munteanu", email: "alina.m@exemplu.ro", phone: "0799 777 888", type: "personal", amount: 20000, bank: "Raiffeisen Bank", status: "approved", date: "10 apr 2026", brokerId: "tudor-mihai", notes: [{ text: "Aprobat rapid — profil excelent.", author: "Tudor Mihai", ts: 1745000000000 }] },
  { id: "APP008", name: "Florin Petre", email: "florin.p@exemplu.ro", phone: "0711 888 999", type: "refinantare", amount: 120000, bank: "BRD", status: "pending", date: "5 mai 2026", brokerId: "ana-maria-erji", notes: [] },
];

const initialInsuranceOffers: InsuranceOffer[] = [
  { id: "locuinta", tag: "Obligatoriu", tagColor: "bg-red-50 text-red-600", priceFrom: 50, priceNote: "RON/an", highlight: "PAD Tip B: 50 RON/an (acoperire 50.000 RON) · PAD Tip A: 130 RON/an (acoperire 100.000 RON) · Facultativă apartament: de la 150 RON/an", benefits: ["PAD Tip B (zidărie nearsă) — 50 RON/an · PAD Tip A — 130 RON/an", "Facultativă apartament: 150 – 400 RON/an (incendiu, furt, apă)", "Răspundere civilă față de vecini inclusă"], providers: ["Allianz", "Groupama", "Omniasig", "Asirom"] },
  { id: "rca", tag: "Obligatoriu", tagColor: "bg-red-50 text-red-600", priceFrom: 700, priceNote: "RON/an", highlight: "Tarif real mai 2026: 700 – 1.500 RON/an (90% din polițe sub 2.000 RON) — comparăm toți asigurătorii autorizați ASF", benefits: ["Daune materiale terți — nelimitat", "Vătămări corporale complete", "Asistență rutieră 24/7"], providers: ["Allianz Tiriac", "GRAWE", "Groupama", "Omniasig", "Generali"] },
  { id: "casco", tag: "Recomandat", tagColor: "bg-blue-50 text-blue-600", priceFrom: 1500, priceNote: "RON/an", highlight: "Tarif 3–6% din valoarea mașinii/an · Mașină 10.000€: 1.500–2.500 RON · Mașină 20.000€: 3.000–5.500 RON", benefits: ["Coliziune și răsturnare — orice culpă", "Furt, fenomene naturale, vandalism", "Mașină de înlocuire inclusă"], providers: ["Allianz Tiriac", "Generali", "Groupama", "Omniasig"] },
  { id: "calatorie", tag: "Popular", tagColor: "bg-amber-50 text-amber-600", priceFrom: 28, priceNote: "RON/călătorie", highlight: "Abonament anual Europa nelimitat de la 165 RON (mai 2026) — ideal pentru călători frecvenți", benefits: ["Urgențe medicale — cheltuieli nelimitate", "Anulare zbor și pierdere bagaje", "Transport medical și repatriere"], providers: ["Allianz Travel", "Groupama", "Generali", "AXA"] },
  { id: "viata", tag: "Credit ipotecar", tagColor: "bg-purple-50 text-purple-600", priceFrom: 720, priceNote: "RON/an", highlight: "Obligatorie pentru credit ipotecar — negociem grupat cu dosarul. Prețuri mai 2026: de la 720 RON/an (35 ani, nefumător)", benefits: ["Deces din orice cauză — sumă integrală", "Invaliditate permanentă totală/parțială", "Cesionare bancă pentru credit ipotecar"], providers: ["Allianz Life", "Generali", "Asirom VIG", "NN Insurance"] },
  { id: "sanatate", tag: "Fără așteptare", tagColor: "bg-emerald-50 text-emerald-600", priceFrom: 1260, priceNote: "RON/an", highlight: "Medicover StartUp: 1.260 RON/an · Regina Maria Clasic: 1.500 RON/an · MedLife Smart: 1.320 RON/an (mai 2026)", benefits: ["Consultații specialiști fără bilet trimitere", "Analize, CT, RMN incluse", "Urgențe în rețeaua parteneră"], providers: ["Medicover", "Regina Maria", "MedLife", "Sanador"] },
];

const initialInsuranceRequests: InsuranceRequest[] = [
  { id: "INS001", name: "Ana Popa", email: "ana@exemplu.ro", phone: "0711 100 200", type: "Asigurare locuință", status: "contacted", date: "02 mai 2026" },
  { id: "INS002", name: "Radu Stoica", email: "radu@exemplu.ro", phone: "0722 200 300", type: "RCA — Răspundere civilă", status: "pending", date: "30 apr 2026" },
  { id: "INS003", name: "Cristina Vlad", email: "cristina@exemplu.ro", phone: "0733 300 400", type: "Asigurare de viață", status: "pending", date: "27 apr 2026" },
];

const initialGuides: Guide[] = [
  { slug: "credit-ipotecar-ghid-complet", title: "Ghid complet credit ipotecar", category: "CREDIT IPOTECAR", excerpt: "Află tot ce trebuie să știi înainte să îți cumperi o locuință prin credit ipotecar.", readTime: "8 min", image: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&q=80&w=800", date: "15 mai" },
  { slug: "dae-vs-dobanda-nominala", title: "DAE vs. dobânda nominală — ce trebuie să știi", category: "EDUCAȚIE FINANCIARĂ", excerpt: "DAE include dobânda nominală plus toate comisioanele obligatorii.", readTime: "5 min", image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=800", date: "3 mai" },
  { slug: "refinantare-credit-cand-are-sens", title: "Refinanțare credit — când are sens", category: "REFINANȚARE", excerpt: "Calculează dacă scade suficient rata pentru a acoperi costurile noii bănci.", readTime: "6 min", image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800", date: "28 apr" },
  { slug: "credit-personal-fara-garantii", title: "Credit personal fără garanții — ghid complet", category: "CREDIT PERSONAL", excerpt: "Creditele de nevoi personale nu necesită garanții imobiliare.", readTime: "6 min", image: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=800", date: "20 apr" },
  { slug: "prima-casa-ghid", title: "Prima ta casă — ghidul complet pentru cumpărători", category: "CREDIT IPOTECAR", excerpt: "Tot procesul de cumpărare a primei locuințe explicat pas cu pas.", readTime: "10 min", image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&q=80&w=800", date: "12 apr" },
  { slug: "pfa-credit-documente", title: "Credit PFA — documente și bănci care acceptă", category: "PFA & ANTREPRENORI", excerpt: "Care bănci au criteriile cele mai flexibile pentru PFA.", readTime: "7 min", image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800", date: "5 apr" },
];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>(initialApplications);
  const [insuranceRequests, setInsuranceRequests] = useState<InsuranceRequest[]>(initialInsuranceRequests);
  const [insuranceOffers, setInsuranceOffers] = useState<InsuranceOffer[]>(initialInsuranceOffers);
  const [guides, setGuides] = useState<Guide[]>(initialGuides);
  const [adminBanks, setAdminBanks] = useState(initialBanks);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  // Sync visibility/featured/order from backend on mount (admin can toggle from /admin → Banks)
  useEffect(() => {
    const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL ?? "";
    fetch(`${API_BASE}/api/admin/banks`, {
      headers: (() => {
        const t = localStorage.getItem("finexperts_token");
        return t ? { Authorization: `Bearer ${t}` } : {};
      })(),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .catch(() => fetch(`${API_BASE}/api/banks`).then((r) => r.json()))
      .then((apiBanks: any[]) => {
        if (!Array.isArray(apiBanks)) return;
        const flagsById = new Map(apiBanks.map((b) => [b.id, b]));
        setAdminBanks((prev) =>
          prev
            .map((b) => {
              const api = flagsById.get(b.id);
              if (!api) return { ...b, _active: true, _featured: true, _order: 0 };
              return {
                ...b,
                ratePersonal: parseFloat(api.rate_personal) || b.ratePersonal,
                rateIpotecar: parseFloat(api.rate_ipotecar) || b.rateIpotecar,
                daePersonal: parseFloat(api.dae_personal) || b.daePersonal,
                daeIpotecar: parseFloat(api.dae_ipotecar) || b.daeIpotecar,
                rating: parseFloat(api.rating) || b.rating,
                _active: api.is_active !== false,
                _featured: api.is_featured !== false,
                _order: api.display_order || 0,
              } as any;
            })
            .filter((b: any) => b._active !== false)
            .sort((a: any, b: any) => (a._order || 0) - (b._order || 0))
        );
      })
      .catch(() => { /* keep local fallback */ });
  }, []);

  const updateApplication = (id: string, updates: Partial<Application>) => {
    setApplications(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const addNoteToApplication = (id: string, note: ApplicationNote) => {
    setApplications(prev => prev.map(a =>
      a.id === id ? { ...a, notes: [...(a.notes || []), note] } : a
    ));
  };

  const addApplication = (app: Omit<Application, "id" | "date">) => {
    const newApp: Application = {
      ...app,
      id: "APP" + String(applications.length + 1).padStart(3, "0"),
      date: new Date().toLocaleDateString("ro-RO", { day: "2-digit", month: "short", year: "numeric" }),
      notes: [],
    };
    setApplications(prev => [newApp, ...prev]);
  };

  const addInsuranceRequest = (req: Omit<InsuranceRequest, "id" | "date">) => {
    const newReq: InsuranceRequest = {
      ...req,
      id: "INS" + String(insuranceRequests.length + 1).padStart(3, "0"),
      date: new Date().toLocaleDateString("ro-RO", { day: "2-digit", month: "short", year: "numeric" }),
    };
    setInsuranceRequests(prev => [newReq, ...prev]);
  };

  return (
    <StoreContext.Provider value={{
      applications, setApplications, updateApplication, addNoteToApplication,
      insuranceRequests, setInsuranceRequests,
      insuranceOffers, setInsuranceOffers,
      guides, setGuides,
      adminBanks, setAdminBanks,
      addApplication, addInsuranceRequest,
      siteSettings, setSiteSettings,
    }}>
      {children}
    </StoreContext.Provider>
  );
}
