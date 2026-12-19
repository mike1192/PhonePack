export const PACK_FACEBOOK_URL = "https://www.facebook.com/";

export function createWhatsAppUrl(message: string, phoneNumber = "") {
  const normalizedNumber = phoneNumber.replace(/\D/g, "");
  const baseUrl = normalizedNumber ? `https://wa.me/${normalizedNumber}` : "https://wa.me/";
  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildPackMessage(
  templateName: string,
  service: string,
  customerName: string,
  siteName = "PhonePack",
) {
  const introduction = customerName.trim()
    ? `Bonjour, je m’appelle ${customerName.trim()}.`
    : "Bonjour,";

  return `${introduction} Je souhaite obtenir ${templateName} de ${siteName}. Formule choisie : ${service}. Pouvez-vous me donner le tarif et les prochaines étapes ?`;
}

export function buildProductMessage(phoneName: string, price: string, storeName: string) {
  return `Bonjour ${storeName}, je suis intéressé par ${phoneName} affiché à ${price}. Est-il toujours disponible ?`;
}
