export type Bank = {
  id: string;
  name: string;
  initials: string;
  color: string;
  logo: string;
  ratePersonal: number;
  rateIpotecar: number;
  marginIpotecar: number;
  daePersonal: number;
  daeIpotecar: number;
  rating: number;
  rank: number;
  badge?: string;
  badgeColor?: string;
  slug: string;
  description: string;
  advantages: string[];
  disadvantages: string[];
  minAmountPersonal: number;
  maxAmountPersonal: number;
  minAmountIpotecar: number;
  maxAmountIpotecar: number;
  minMonthsPersonal: number;
  maxMonthsPersonal: number;
  minMonthsIpotecar: number;
  maxMonthsIpotecar: number;
  fixedPeriodMonths?: number;
};

// ── IRCC automat cu actualizare trimestrială ──────────────────────────────────
const IRCC_TABLE: Record<string, number> = {
  "2025-Q1": 6.06,
  "2025-Q2": 6.06,
  "2025-Q3": 5.68,
  "2025-Q4": 5.68,
  "2026-Q1": 5.68,
  "2026-Q2": 5.58,
  "2026-Q3": 5.56,
};

export function getCurrentIRCC(): number {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const quarter = Math.ceil(month / 3);
  const key = `${year}-Q${quarter}`;
  if (IRCC_TABLE[key] !== undefined) return IRCC_TABLE[key];
  const keys = Object.keys(IRCC_TABLE).sort();
  return IRCC_TABLE[keys[keys.length - 1]];
}

export function getCurrentIRCCLabel(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const quarter = Math.ceil(month / 3);
  return `IRCC T${quarter}/${year} = ${getCurrentIRCC().toFixed(2)}%`;
}

export const IRCC = getCurrentIRCC();

// ── Date bănci — dobânzi orientative (actualizate 04.05.2026) ─────────────────
// rateIpotecar  = cea mai bună dobândă fixă accesibilă (produs standard/virare)
// marginIpotecar = cea mai bună marjă variabilă (IRCC + marjă)
// ratePersonal  = dobândă nominală fixă minimă/an credit personal
// fixedPeriodMonths = durata dobânzii fixe (în luni) pentru graficul de rambursare
export const banks: Bank[] = [
  {
    id: "raiffeisen",
    name: "Raiffeisen Bank",
    initials: "RB",
    color: "#FFDD00",
    logo: "/logos/raiffeisen.svg",
    ratePersonal: 5.55,
    rateIpotecar: 4.75,
    marginIpotecar: 2.15,
    daePersonal: 9.49,
    daeIpotecar: 5.35,
    rating: 4.4,
    rank: 1,
    badge: "CEA MAI BUNĂ OFERTĂ",
    badgeColor: "#FFDD00",
    slug: "raiffeisen",
    fixedPeriodMonths: 36,
    description: "Raiffeisen Bank România — credit ipotecar cu dobândă fixă de la 4,75%/an. Flexicredit personal cu dobândă fixă de la 5,55%/an, 100% online.",
    advantages: ["Dobândă fixă ipotecar de la 4,75%/an — top piață", "Marjă variabilă 2,15% (IRCC+2,15%)", "Aplicare online completă", "Până la 250.000 RON personal"],
    disadvantages: ["Necesită virare salariu pentru dobândă redusă", "Scoring minim restrictiv"],
    minAmountPersonal: 1000, maxAmountPersonal: 250000,
    minAmountIpotecar: 30000, maxAmountIpotecar: 700000,
    minMonthsPersonal: 6, maxMonthsPersonal: 60,
    minMonthsIpotecar: 60, maxMonthsIpotecar: 420,
  },
  {
    id: "unicredit",
    name: "UniCredit Bank",
    initials: "UC",
    color: "#E11F26",
    logo: "/logos/unicredit.svg",
    ratePersonal: 10.75,
    rateIpotecar: 4.99,
    marginIpotecar: 2.10,
    daePersonal: 11.60,
    daeIpotecar: 5.60,
    rating: 4.1,
    rank: 2,
    badge: "DOBÂNDĂ FIXĂ 5ANI 4,59%",
    badgeColor: "#E11F26",
    slug: "unicredit",
    fixedPeriodMonths: 60,
    description: "UniCredit Bank România — parte din grupul european UniCredit. Credit ipotecar cu dobândă fixă de la 4,99%/an (3 ani) sau 4,59%/an (5 ani, cu virare).",
    advantages: ["Dobândă fixă 5 ani de la 4,59% — cea mai mică pe piață", "Marjă variabilă 2,10% (IRCC+2,10%)", "Credite în EUR disponibile", "Până la 250.000 RON personal"],
    disadvantages: ["Necesită virare salariu pentru dobânda minimă", "Documente suplimentare pentru PFA"],
    minAmountPersonal: 3000, maxAmountPersonal: 250000,
    minAmountIpotecar: 30000, maxAmountIpotecar: 700000,
    minMonthsPersonal: 6, maxMonthsPersonal: 60,
    minMonthsIpotecar: 60, maxMonthsIpotecar: 420,
  },
  {
    id: "brd",
    name: "BRD",
    initials: "BRD",
    color: "#0055A4",
    logo: "/logos/brd.png",
    ratePersonal: 9.49,
    rateIpotecar: 5.25,
    marginIpotecar: 2.30,
    daePersonal: 10.28,
    daeIpotecar: 5.85,
    rating: 4.3,
    rank: 3,
    badge: "TOP 3 IPOTECAR",
    badgeColor: "#0055A4",
    slug: "brd",
    fixedPeriodMonths: 36,
    description: "BRD – Groupe Société Générale, a doua bancă din România. Credit ipotecar cu dobândă fixă de la 5,25%/an (3 ani, virare) sau 5,05%/an (avans ≥20%).",
    advantages: ["Dobândă fixă ipotecar de la 5,05%/an", "Marjă variabilă 2,30% (IRCC+2,30%)", "Rambursare anticipată fără penalități", "Rețea extinsă sucursale"],
    disadvantages: ["Sumă maximă personal mai mică (100.000 RON)", "Comision analiză dosar 900 RON"],
    minAmountPersonal: 3000, maxAmountPersonal: 100000,
    minAmountIpotecar: 30000, maxAmountIpotecar: 700000,
    minMonthsPersonal: 6, maxMonthsPersonal: 60,
    minMonthsIpotecar: 60, maxMonthsIpotecar: 420,
  },
  {
    id: "bcr",
    name: "BCR",
    initials: "BCR",
    color: "#2870ed",
    logo: "/logos/bcr.svg",
    ratePersonal: 7.99,
    rateIpotecar: 5.19,
    marginIpotecar: 2.30,
    daePersonal: 9.20,
    daeIpotecar: 5.79,
    rating: 4.3,
    rank: 4,
    badge: "REȚEA NAȚIONALĂ",
    badgeColor: "#2870ed",
    slug: "bcr",
    fixedPeriodMonths: 36,
    description: "BCR — cea mai mare bancă după active, membră Erste Group. Credit ipotecar Casa Mea cu dobândă fixă de la 5,19%/an (Beneficii, 3 ani), George Credit 100% online.",
    advantages: ["Casa Mea: dobândă fixă 3 ani de la 5,19% (Beneficii)", "Marjă variabilă 2,30% (IRCC+2,30%)", "Cea mai mare rețea națională (800+ sucursale)", "George Credit 100% online"],
    disadvantages: ["Asigurare de viață obligatorie la Casa Mea", "Necesită virare salariu pentru dobânda minimă"],
    minAmountPersonal: 2000, maxAmountPersonal: 150000,
    minAmountIpotecar: 30000, maxAmountIpotecar: 1000000,
    minMonthsPersonal: 6, maxMonthsPersonal: 60,
    minMonthsIpotecar: 60, maxMonthsIpotecar: 420,
  },
  {
    id: "intesa-sanpaolo",
    name: "Intesa Sanpaolo Bank",
    initials: "IS",
    color: "#003087",
    logo: "/logos/intesa.png",
    ratePersonal: 11.49,
    rateIpotecar: 5.09,
    marginIpotecar: 2.25,
    daePersonal: 12.40,
    daeIpotecar: 5.70,
    rating: 4.1,
    rank: 5,
    slug: "intesa-sanpaolo",
    fixedPeriodMonths: 36,
    description: "Intesa Sanpaolo Bank România — filială a grupului italian Intesa Sanpaolo. Credit ipotecar cu dobândă fixă de la 5,09%/an (virare, 3 ani).",
    advantages: ["Dobândă fixă ipotecar de la 5,09%/an (virare)", "Marjă variabilă 2,25% (IRCC+2,25%)", "Aprobare rapidă 24-48h", "Grup bancar european solid"],
    disadvantages: ["Dobândă personal mai ridicată", "Rețea de sucursale limitată"],
    minAmountPersonal: 1500, maxAmountPersonal: 200000,
    minAmountIpotecar: 30000, maxAmountIpotecar: 800000,
    minMonthsPersonal: 6, maxMonthsPersonal: 60,
    minMonthsIpotecar: 60, maxMonthsIpotecar: 420,
  },
  {
    id: "garanti-bbva",
    name: "Garanti BBVA",
    initials: "GB",
    color: "#00A758",
    logo: "/logos/garanti.png",
    ratePersonal: 4.99,
    rateIpotecar: 5.79,
    marginIpotecar: 2.25,
    daePersonal: 6.80,
    daeIpotecar: 6.40,
    rating: 4.0,
    rank: 6,
    badge: "PERSONAL 4,99%",
    badgeColor: "#00A758",
    slug: "garanti-bbva",
    fixedPeriodMonths: 60,
    description: "Garanti BBVA România — dobândă fixă 4,99%/an personal (cea mai mică de pe piață). Credit ipotecar cu dobândă fixă 5 ani de la 5,79%/an.",
    advantages: ["Dobândă personal 4,99% — cea mai competitivă", "Credit fără garanții până la 250.000 RON", "Marjă variabilă 2,25% (IRCC+2,25%)", "Digital banking avansat"],
    disadvantages: ["Rețea limitată de sucursale", "Condiții eligibilitate stricte pentru rata minimă"],
    minAmountPersonal: 2000, maxAmountPersonal: 250000,
    minAmountIpotecar: 30000, maxAmountIpotecar: 500000,
    minMonthsPersonal: 6, maxMonthsPersonal: 60,
    minMonthsIpotecar: 60, maxMonthsIpotecar: 420,
  },
  {
    id: "exim-bank",
    name: "Exim Banca Românească",
    initials: "EB",
    color: "#00338D",
    logo: "/logos/exim.svg",
    ratePersonal: 10.25,
    rateIpotecar: 4.99,
    marginIpotecar: 3.00,
    daePersonal: 11.10,
    daeIpotecar: 5.55,
    rating: 4.0,
    rank: 7,
    badge: "BANCĂ DE STAT",
    badgeColor: "#00338D",
    slug: "exim-bank",
    fixedPeriodMonths: 36,
    description: "Exim Banca Românească — bancă de stat cu stabilitate garantată. Credit ipotecar cu dobândă fixă de la 4,99%/an (virare, 3 ani).",
    advantages: ["Capital de stat — stabilitate maximă", "Dobândă fixă ipotecar de la 4,99%/an (virare)", "Condiții flexibile antreprenori"],
    disadvantages: ["Marjă variabilă mai ridicată (3,00%)", "Rețea limitată de sucursale", "Procese de aprobare mai lente"],
    minAmountPersonal: 2000, maxAmountPersonal: 100000,
    minAmountIpotecar: 30000, maxAmountIpotecar: 400000,
    minMonthsPersonal: 6, maxMonthsPersonal: 60,
    minMonthsIpotecar: 60, maxMonthsIpotecar: 420,
  },
  {
    id: "libra-bank",
    name: "Libra Internet Bank",
    initials: "LB",
    color: "#5B21B6",
    logo: "/logos/libra.svg",
    ratePersonal: 11.99,
    rateIpotecar: 8.03,
    marginIpotecar: 2.45,
    daePersonal: 12.90,
    daeIpotecar: 8.65,
    rating: 3.8,
    rank: 8,
    slug: "libra-bank",
    fixedPeriodMonths: 36,
    description: "Libra Internet Bank — bancă 100% digitală, ideală pentru antreprenori, PFA și freelanceri. Credit ipotecar variabil IRCC+2,45%/an.",
    advantages: ["Bancă 100% digitală", "Procese simplificate online", "Ideal antreprenori și PFA"],
    disadvantages: ["Dobândă ipotecar mai ridicată (predominant variabilă)", "Fără rețea fizică de sucursale"],
    minAmountPersonal: 1000, maxAmountPersonal: 60000,
    minAmountIpotecar: 30000, maxAmountIpotecar: 350000,
    minMonthsPersonal: 6, maxMonthsPersonal: 60,
    minMonthsIpotecar: 60, maxMonthsIpotecar: 420,
  },
  {
    id: "nexent-bank",
    name: "Nexent Bank",
    initials: "NB",
    color: "#1E293B",
    logo: "/logos/nexent.png",
    ratePersonal: 13.99,
    rateIpotecar: 8.09,
    marginIpotecar: 2.51,
    daePersonal: 15.20,
    daeIpotecar: 8.70,
    rating: 3.6,
    rank: 9,
    slug: "nexent-bank",
    fixedPeriodMonths: 36,
    description: "Nexent Bank (fosta CEB) — soluții de creditare pentru persoane fizice și IMM-uri. Credit ipotecar variabil IRCC+2,51%/an.",
    advantages: ["Aprobare rapidă", "Condiții flexibile", "Ofertă specială cu card"],
    disadvantages: ["Dobânzi ipotecar mai ridicate", "Rețea limitată"],
    minAmountPersonal: 1000, maxAmountPersonal: 50000,
    minAmountIpotecar: 20000, maxAmountIpotecar: 250000,
    minMonthsPersonal: 6, maxMonthsPersonal: 60,
    minMonthsIpotecar: 60, maxMonthsIpotecar: 420,
  },
  {
    id: "patria-bank",
    name: "Patria Bank",
    initials: "PB",
    color: "#0B1F5C",
    logo: "/logos/patria.svg",
    ratePersonal: 12.99,
    rateIpotecar: 9.08,
    marginIpotecar: 3.50,
    daePersonal: 14.15,
    daeIpotecar: 9.70,
    rating: 3.7,
    rank: 10,
    slug: "patria-bank",
    fixedPeriodMonths: 36,
    description: "Patria Bank — soluții flexibile pentru persoane fizice, PFA și antreprenori, inclusiv cu venituri variabile sau din chirii.",
    advantages: ["Acceptă PFA și liber profesioniști", "Aprobare flexibilă", "Filiale în zone rurale"],
    disadvantages: ["Dobânzi mai ridicate față de băncile mari", "Sumă maximă mai mică"],
    minAmountPersonal: 500, maxAmountPersonal: 50000,
    minAmountIpotecar: 20000, maxAmountIpotecar: 300000,
    minMonthsPersonal: 6, maxMonthsPersonal: 60,
    minMonthsIpotecar: 60, maxMonthsIpotecar: 420,
  },
];

export function calculateMonthlyPayment(principal: number, annualRate: number, months: number): number {
  const r = annualRate / 12 / 100;
  if (r === 0) return principal / months;
  return principal * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
}

export function formatRON(value: number): string {
  return new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 0 }).format(value) + " RON";
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat("ro-RO", { maximumFractionDigits: decimals }).format(value);
}
