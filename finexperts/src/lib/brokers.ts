export type Broker = {
  id: string;
  name: string;
  role: string;
  avatar: string;
  color: string;
  email: string;
  phone: string;
};

export const BROKERS: Broker[] = [
  {
    id: "alexandra",
    name: "Alexandra Achim",
    role: "Manager de franciză",
    avatar: "AA",
    color: "#C49A20",
    email: "alexandra.achim@finexperts.ro",
    phone: "0799 715 101",
  },
  {
    id: "cristina",
    name: "Cristina Coman",
    role: "Broker de Credite",
    avatar: "CC",
    color: "#0B2E2E",
    email: "cristina.coman@finexperts.ro",
    phone: "0725 596 672",
  },
  {
    id: "erji",
    name: "Ana-Maria Erji",
    role: "Broker de Credite",
    avatar: "AE",
    color: "#2E7D5B",
    email: "ana-maria.gheorghe@finexperts.ro",
    phone: "0755 251 860",
  },
  {
    id: "tudor",
    name: "Mihai Tudor",
    role: "Broker de Credite",
    avatar: "TM",
    color: "#005BAA",
    email: "mihai.tudor@finexperts.ro",
    phone: "0799 717 737",
  },
];

export const CC_EMAIL = "office@finexperts.ro";

const INS_EMAIL_KEY = "finexperts_insurance_email";
const INS_CC_KEY    = "finexperts_insurance_cc";

export function getInsuranceEmail(): string {
  try { return localStorage.getItem(INS_EMAIL_KEY) || CC_EMAIL; }
  catch { return CC_EMAIL; }
}
export function setInsuranceEmail(email: string): void {
  try { localStorage.setItem(INS_EMAIL_KEY, email); } catch { /* noop */ }
}

export function getInsuranceCcEmail(): string {
  try { return localStorage.getItem(INS_CC_KEY) || ""; }
  catch { return ""; }
}
export function setInsuranceCcEmail(email: string): void {
  try { localStorage.setItem(INS_CC_KEY, email); } catch { /* noop */ }
}

export function buildInsuranceMailto(to: string, cc: string, subject: string, body: string): string {
  const params: string[] = [`subject=${encodeURIComponent(subject)}`, `body=${encodeURIComponent(body)}`];
  if (cc) params.push(`cc=${encodeURIComponent(cc)}`);
  return `mailto:${to}?${params.join("&")}`;
}

export function getBroker(id: string): Broker {
  return BROKERS.find(b => b.id === id) ?? BROKERS[0];
}

export function getStoredBrokerId(): string {
  try { return localStorage.getItem("finexperts_broker") ?? "alexandra"; }
  catch { return "alexandra"; }
}

export function setStoredBrokerId(id: string): void {
  try { localStorage.setItem("finexperts_broker", id); }
  catch { /* noop */ }
}

export function buildBrokerMailto(broker: Broker, subject: string, body: string): string {
  return `mailto:${broker.email}?cc=${encodeURIComponent(CC_EMAIL)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
