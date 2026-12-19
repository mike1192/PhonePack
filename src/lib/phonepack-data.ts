import {
  phones as defaultPhones,
  templates as defaultTemplates,
  type Phone,
  type PhoneTemplate,
} from "@/lib/phone-data";

export interface PackSettings {
  siteName: string;
  sellerName: string;
  whatsappNumber: string;
  facebookUrl: string;
  announcement: string;
  email: string;
  adminPassword: string;
}

export interface PhonePackData {
  templates: PhoneTemplate[];
  phones: Phone[];
  settings: PackSettings;
}

export const defaultSettings: PackSettings = {
  siteName: "PhonePack",
  sellerName: "Équipe PhonePack",
  whatsappNumber: "2250701020304",
  facebookUrl: "https://www.facebook.com/PhonePack",
  announcement: "Les boutiques présentées sont des démonstrations.",
  email: "contact@phonepack.ci",
  adminPassword: "PhonePack2026",
};

export const defaultPhonePackData: PhonePackData = {
  templates: defaultTemplates,
  phones: defaultPhones,
  settings: defaultSettings,
};

export function clonePhonePackData(data: PhonePackData): PhonePackData {
  return {
    templates: data.templates.map((item) => ({ ...item })),
    phones: data.phones.map((item) => ({ ...item })),
    settings: { ...data.settings },
  };
}

export function toPublicPhonePackData(data: PhonePackData): PhonePackData {
  const publicData = clonePhonePackData(data);
  publicData.settings.adminPassword = "";
  return publicData;
}
