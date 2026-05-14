import { createContext } from "react";
import { banks as initialBanks, Bank } from "./data";
import type {
  Application,
  ApplicationNote,
  InsuranceRequest,
  InsuranceOffer,
  Guide,
  SiteSettings,
} from "./store-types";

export type { Bank };

export interface StoreContextType {
  applications: Application[];
  setApplications: (apps: Application[]) => void;
  updateApplication: (id: string, updates: Partial<Application>) => void;
  addNoteToApplication: (id: string, note: ApplicationNote) => void;
  insuranceRequests: InsuranceRequest[];
  setInsuranceRequests: (reqs: InsuranceRequest[]) => void;
  insuranceOffers: InsuranceOffer[];
  setInsuranceOffers: (offers: InsuranceOffer[]) => void;
  guides: Guide[];
  setGuides: (guides: Guide[]) => void;
  adminBanks: Bank[];
  setAdminBanks: (banks: Bank[]) => void;
  addApplication: (app: Omit<Application, "id" | "date">) => void;
  addInsuranceRequest: (req: Omit<InsuranceRequest, "id" | "date">) => void;
  siteSettings: SiteSettings;
  setSiteSettings: (s: SiteSettings) => void;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  irccValue: "5.58%",
  announcementActive: false,
  announcementText: "",
  announcementColor: "gold",
  maintenanceMode: false,
  allowNewRegistrations: true,
  footerNote: "Partener oficial KIWI Finance — autorizat BNR",
  contactPhone: "0799 715 101",
  contactEmail: "office@finexperts.ro",
  contactAddress: "București, România",
  officeHours: "L-V 09:00 - 17:30",
  socialFacebook: "",
  socialInstagram: "",
  socialTiktok: "",
  socialLinkedin: "",
};

export const StoreContext = createContext<StoreContextType>({
  applications: [],
  setApplications: () => {},
  updateApplication: () => {},
  addNoteToApplication: () => {},
  insuranceRequests: [],
  setInsuranceRequests: () => {},
  insuranceOffers: [],
  setInsuranceOffers: () => {},
  guides: [],
  setGuides: () => {},
  adminBanks: initialBanks,
  setAdminBanks: () => {},
  addApplication: () => {},
  addInsuranceRequest: () => {},
  siteSettings: DEFAULT_SETTINGS,
  setSiteSettings: () => {},
});
