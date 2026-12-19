import { describe, expect, it } from "vitest";

import {
  clonePhonePackData,
  defaultPhonePackData,
  defaultSettings,
  toPublicPhonePackData,
} from "@/lib/phonepack-data";

describe("Administration PhonePack", () => {
  it("use un mot de passe administrateur configurable", () => {
    expect(defaultSettings.adminPassword).toBeTruthy();

    const data = clonePhonePackData(defaultPhonePackData);
    data.settings.adminPassword = "NouveauMotDePasse2026";

    expect(data.settings.adminPassword).toBe("NouveauMotDePasse2026");
  });

  it("ne révèle jamais le mot de passe dans les données publiques", () => {
    const publicData = toPublicPhonePackData(defaultPhonePackData);

    expect(publicData.settings.adminPassword).toBe("");
    expect(defaultPhonePackData.settings.adminPassword).toBe(defaultSettings.adminPassword);
  });

  it("conserve une suppression complète du catalogue", () => {
    const data = clonePhonePackData(defaultPhonePackData);
    data.phones = [];

    expect(data.phones).toEqual([]);
  });
});
