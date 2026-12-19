export type TemplateTheme = "theme-nova" | "theme-kiosque" | "theme-atlas" | "theme-pulse";
export type TemplateCategory = "Minimal" | "Coloré" | "Premium" | "Sombre";

export interface PhoneTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  description: string;
  storeName: string;
  seller: string;
  location: string;
  whatsappNumber: string;
  facebookUrl: string;
  theme: TemplateTheme;
  headline: string;
  highlightedWord: string;
  heroImage: string;
}

export interface Phone {
  id: string;
  name: string;
  brand: "iPhone" | "Samsung" | "Google";
  price: number;
  image: string;
  storage: string;
  screen: string;
  camera: string;
  battery: string;
  condition: string;
  color: string;
  stock: number;
  badge?: string;
}

export const templates: PhoneTemplate[] = [
  {
    id: "nova",
    name: "Nova",
    category: "Minimal",
    description:
      "Une vitrine épurée pour comparer les prix et repérer le bon téléphone sans détour.",
    storeName: "Nova Mobile",
    seller: "Alexandre Koné",
    location: "Abidjan · Cocody",
    whatsappNumber: "2250701020304",
    facebookUrl: "https://www.facebook.com/PhonePack",
    theme: "theme-nova",
    headline: "Le bon mobile. En toute simplicité.",
    highlightedWord: "En toute simplicité.",
    heroImage:
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "kiosque",
    name: "Kiosque",
    category: "Coloré",
    description: "Une boutique rythmée par les nouveautés, les offres et les téléphones à la une.",
    storeName: "Le Kiosque",
    seller: "Mariam Diallo",
    location: "Abidjan · Plateau",
    whatsappNumber: "2250701020304",
    facebookUrl: "https://www.facebook.com/PhonePack",
    theme: "theme-kiosque",
    headline: "Les bons plans arrivent sans attendre.",
    highlightedWord: "sans attendre.",
    heroImage:
      "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "atlas",
    name: "Atlas",
    category: "Premium",
    description:
      "Une sélection éditoriale et des fiches détaillées pour une présentation haut de gamme.",
    storeName: "Atlas Phones",
    seller: "Yann N’Guessan",
    location: "Abidjan · Riviera",
    whatsappNumber: "2250701020304",
    facebookUrl: "https://www.facebook.com/PhonePack",
    theme: "theme-atlas",
    headline: "La technologie, choisie avec exigence.",
    highlightedWord: "avec exigence.",
    heroImage:
      "https://images.unsplash.com/photo-1616348436168-de43ad0db179?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "pulse",
    name: "Pulse",
    category: "Sombre",
    description: "Une vitrine immersive pour mettre en avant les nouveautés et modèles tech.",
    storeName: "Pulse Mobile",
    seller: "Kevin Yao",
    location: "Abidjan · Marcory",
    whatsappNumber: "2250701020304",
    facebookUrl: "https://www.facebook.com/PhonePack",
    theme: "theme-pulse",
    headline: "Chaque nouveauté mérite le premier plan.",
    highlightedWord: "le premier plan.",
    heroImage:
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1200&q=85",
  },
];

export const phones: Phone[] = [
  {
    id: "iphone-15-pro",
    name: "iPhone 15 Pro",
    brand: "iPhone",
    price: 685000,
    image:
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=85",
    storage: "256 Go",
    screen: "6,1 pouces Super Retina XDR",
    camera: "48 Mpx · Zoom optique 3×",
    battery: "Jusqu’à 23 h de vidéo",
    condition: "Neuf · Garantie 12 mois",
    color: "Titane naturel",
    stock: 3,
    badge: "Nouveau",
  },
  {
    id: "iphone-13",
    name: "iPhone 13",
    brand: "iPhone",
    price: 285000,
    image:
      "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?auto=format&fit=crop&w=900&q=85",
    storage: "128 Go",
    screen: "6,1 pouces Super Retina XDR",
    camera: "Double capteur 12 Mpx",
    battery: "Jusqu’à 19 h de vidéo",
    condition: "Occasion · Excellent état",
    color: "Minuit",
    stock: 5,
    badge: "Populaire",
  },
  {
    id: "iphone-12",
    name: "iPhone 12",
    brand: "iPhone",
    price: 215000,
    image:
      "https://images.unsplash.com/photo-1616348436168-de43ad0db179?auto=format&fit=crop&w=900&q=85",
    storage: "64 Go",
    screen: "6,1 pouces Super Retina XDR",
    camera: "Double capteur 12 Mpx",
    battery: "Jusqu’à 17 h de vidéo",
    condition: "Occasion · Très bon état",
    color: "Bleu",
    stock: 2,
  },
  {
    id: "galaxy-s23",
    name: "Samsung Galaxy S23",
    brand: "Samsung",
    price: 410000,
    image:
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=85",
    storage: "256 Go",
    screen: "6,1 pouces Dynamic AMOLED 2X",
    camera: "50 Mpx · Zoom optique 3×",
    battery: "3 900 mAh",
    condition: "Neuf · Garantie 12 mois",
    color: "Crème",
    stock: 4,
    badge: "Nouveau",
  },
  {
    id: "galaxy-a54",
    name: "Samsung Galaxy A54",
    brand: "Samsung",
    price: 195000,
    image:
      "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=85",
    storage: "128 Go",
    screen: "6,4 pouces Super AMOLED",
    camera: "50 Mpx · Ultra grand-angle",
    battery: "5 000 mAh",
    condition: "Neuf · Garantie 12 mois",
    color: "Graphite",
    stock: 6,
  },
  {
    id: "pixel-8",
    name: "Google Pixel 8",
    brand: "Google",
    price: 365000,
    image:
      "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=900&q=85",
    storage: "128 Go",
    screen: "6,2 pouces Actua OLED",
    camera: "50 Mpx · Vision nocturne",
    battery: "Plus de 24 h d’autonomie",
    condition: "Neuf · Garantie 12 mois",
    color: "Noir volcanique",
    stock: 2,
    badge: "Photo",
  },
];

export function getTemplate(id: string) {
  return templates.find((template) => template.id === id);
}

export function formatPrice(price: number) {
  return `${new Intl.NumberFormat("fr-FR").format(price)} FCFA`;
}
