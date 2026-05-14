export interface ApplicationNote {
  text: string;
  author: string;
  ts: number;
}

export interface Application {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: "personal" | "ipotecar" | "refinantare";
  amount: number;
  bank?: string;
  status: "pending" | "in_review" | "approved" | "rejected" | "contacted" | "closed";
  date: string;
  message?: string;
  brokerId?: string;
  notes?: ApplicationNote[];
}

export interface InsuranceRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: string;
  status: "pending" | "contacted" | "closed";
  date: string;
}

export interface InsuranceOffer {
  id: string;
  tag: string;
  tagColor: string;
  priceFrom: number;
  priceNote: string;
  highlight: string;
  benefits: string[];
  providers: string[];
}

export interface Guide {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  image: string;
  date: string;
}

export interface SiteSettings {
  irccValue: string;
  announcementActive: boolean;
  announcementText: string;
  announcementColor: "gold" | "teal" | "red" | "green";
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
  footerNote: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  officeHours: string;
  socialFacebook: string;
  socialInstagram: string;
  socialTiktok: string;
  socialLinkedin: string;
}
