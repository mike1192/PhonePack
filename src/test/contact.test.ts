import { describe, expect, it } from "vitest";

import { buildPackMessage, buildProductMessage, createWhatsAppUrl } from "@/lib/contact";
import { templates } from "@/lib/phone-data";

describe("Contact WhatsApp", () => {
  it("dirige la demande vers le numéro renseigné par le vendeur", () => {
    const url = createWhatsAppUrl("Bonjour, est-ce disponible ?", "+225 07 01 02 03 04");

    expect(url).toBe("https://wa.me/2250701020304?text=Bonjour%2C%20est-ce%20disponible%20%3F");
  });

  it("prépare un message avec le modèle et la formule choisis", () => {
    const message = buildPackMessage(
      "Le modèle Nova",
      "Avec personnalisation et mises à jour",
      "Junior",
    );
    const url = createWhatsAppUrl(message, "2250701020304");

    expect(decodeURIComponent(url)).toContain("Le modèle Nova");
    expect(decodeURIComponent(url)).toContain("Avec personnalisation et mises à jour");
    expect(decodeURIComponent(url)).toContain("Junior");
  });

  it("utilise le nom du site configuré dans le message", () => {
    const message = buildPackMessage("Le modèle Nova", "Modèle seul", "", "Maison Mobile");

    expect(message).toContain("de Maison Mobile");
  });

  it("reprend le téléphone et son prix dans la demande produit", () => {
    const message = buildProductMessage("iPhone 13", "285 000 FCFA", "Nova Mobile");

    expect(message).toBe(
      "Bonjour Nova Mobile, je suis intéressé par iPhone 13 affiché à 285 000 FCFA. Est-il toujours disponible ?",
    );
  });

  it("configure chaque modèle avec un WhatsApp et un Facebook valides", () => {
    for (const template of templates) {
      expect(template.whatsappNumber.replace(/\D/g, "")).toMatch(/^225\d{10}$/);
      expect(() => new URL(template.facebookUrl)).not.toThrow();
      expect(template.facebookUrl).not.toBe("https://www.facebook.com/");
    }
  });
});
