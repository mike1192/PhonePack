import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Camera,
  Check,
  ChevronRight,
  Facebook,
  MapPin,
  Menu,
  MessageCircle,
  MonitorSmartphone,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";

import { ContactDialog } from "@/components/ContactDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { buildProductMessage, createWhatsAppUrl } from "@/lib/contact";
import { formatPrice, type Phone, type PhoneTemplate } from "@/lib/phone-data";
import { usePhonePackData, usePhonePackDataStatus } from "@/lib/admin-store";
import { cn } from "@/lib/utils";

const brands = ["Tous", "iPhone", "Samsung", "Google"] as const;

export function PhoneStore({ template }: { template: PhoneTemplate }) {
  const data = usePhonePackData();
  const { loading, error } = usePhonePackDataStatus();
  template = data.templates.find((item) => item.id === template.id) ?? template;
  const phones = data.phones;
  const [brand, setBrand] = useState<(typeof brands)[number]>("Tous");
  const [search, setSearch] = useState("");
  const [selectedPhone, setSelectedPhone] = useState<Phone | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const filteredPhones = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    return phones.filter((phone) => {
      const matchesBrand = brand === "Tous" || phone.brand === brand;
      const matchesSearch =
        !query || `${phone.name} ${phone.storage}`.toLocaleLowerCase("fr").includes(query);
      return matchesBrand && matchesSearch;
    });
  }, [brand, phones, search]);

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-background text-foreground">
        <p className="text-sm text-muted-foreground">Chargement de la boutique…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
        <div className="max-w-md text-center">
          <h1 className="font-display text-4xl">Boutique indisponible</h1>
          <p className="mt-3 text-sm text-muted-foreground">{error}</p>
        </div>
      </main>
    );
  }

  const headlineStart = template.headline.replace(template.highlightedWord, "");
  const heroPhone = phones.find((phone) => phone.image === template.heroImage) ?? phones[0];
  const startingPrice = phones.length ? Math.min(...phones.map((phone) => phone.price)) : null;
  const sellerInitials = template.seller
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold sm:text-sm">
            <ArrowLeft className="size-4" /> Retour au pack
          </Link>
          <span className="hidden text-xs text-primary-foreground/60 sm:block">
            Démo du modèle {template.name}
          </span>
          <Button
            size="sm"
            variant="accent"
            onClick={() => setContactOpen(true)}
            className="h-8 rounded-full px-3 text-xs"
          >
            Choisir ce modèle <ArrowUpRight className="size-3.5" />
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "demo-theme min-h-screen bg-demo-bg font-sans text-demo-text",
          template.theme,
          `layout-${template.id}`,
        )}
      >
        <header className="demo-nav border-b border-demo-line">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <a
              href="#"
              className="demo-brand text-xl font-extrabold tracking-tight"
              aria-label={`${template.storeName}, accueil`}
            >
              {template.storeName}
              <span className="text-demo-accent">.</span>
            </a>
            <nav
              className="hidden items-center gap-8 text-sm font-medium md:flex"
              aria-label="Navigation de la boutique"
            >
              <a href="#stock" className="transition hover:text-demo-muted">
                Téléphones
              </a>
              <a href="#vendeur" className="transition hover:text-demo-muted">
                Le vendeur
              </a>
              <a href="#contact" className="transition hover:text-demo-muted">
                Contact
              </a>
            </nav>
            <div className="hidden items-center gap-2 md:flex">
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="text-demo-text hover:bg-demo-surface hover:text-demo-text"
              >
                <a
                  href={template.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                >
                  <Facebook className="size-4" />
                </a>
              </Button>
              <Button
                asChild
                className="rounded-full bg-demo-accent px-5 text-demo-accent-text hover:bg-demo-accent/85"
              >
                <a
                  href={createWhatsAppUrl(
                    `Bonjour ${template.storeName}, je souhaite voir vos téléphones disponibles.`,
                    template.whatsappNumber,
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
              </Button>
            </div>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full border border-demo-line md:hidden"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
          {menuOpen && (
            <nav
              className="grid gap-1 border-t border-demo-line px-4 py-4 md:hidden"
              aria-label="Navigation mobile"
            >
              <a
                onClick={() => setMenuOpen(false)}
                href="#stock"
                className="rounded-lg px-3 py-3 hover:bg-demo-surface"
              >
                Téléphones
              </a>
              <a
                onClick={() => setMenuOpen(false)}
                href="#vendeur"
                className="rounded-lg px-3 py-3 hover:bg-demo-surface"
              >
                Le vendeur
              </a>
              <a
                onClick={() => setMenuOpen(false)}
                href="#contact"
                className="rounded-lg px-3 py-3 hover:bg-demo-surface"
              >
                Contact
              </a>
            </nav>
          )}
        </header>

        <main>
          <section className="demo-hero overflow-hidden border-b border-demo-line">
            <div className="demo-hero-grid mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:min-h-[620px] lg:grid-cols-2 lg:px-8 lg:py-20">
              <div className="demo-hero-copy relative z-10">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-demo-line bg-demo-surface px-3 py-1.5 text-xs font-semibold text-demo-muted">
                  <span className="size-2 rounded-full bg-demo-accent" /> Boutique démo · Contact
                  direct
                </div>
                <h1 className="demo-title max-w-2xl font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
                  {headlineStart}
                  <span className="demo-highlight italic text-demo-accent">
                    {template.highlightedWord}
                  </span>
                </h1>
                <p className="mt-6 max-w-lg text-base leading-relaxed text-demo-muted sm:text-lg">
                  iPhone, Samsung et Google Pixel sélectionnés pour vous. Consultez les prix et les
                  détails, puis échangez directement avec {template.seller.split(" ")[0]}.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button
                    asChild
                    className="h-12 rounded-full bg-demo-accent px-6 text-demo-accent-text hover:bg-demo-accent/85"
                  >
                    <a href="#stock">
                      Découvrir le stock <ArrowRight className="size-4" />
                    </a>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-full border-demo-line bg-transparent px-6 text-demo-text hover:bg-demo-surface hover:text-demo-text"
                  >
                    <a
                      href={createWhatsAppUrl(
                        `Bonjour ${template.storeName}, je cherche un téléphone.`,
                        template.whatsappNumber,
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle className="size-4" /> Nous écrire
                    </a>
                  </Button>
                </div>
                <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-demo-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-demo-accent" /> Prix affichés
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-demo-accent" /> Détails complets
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-demo-accent" /> Sans paiement en ligne
                  </span>
                </div>
              </div>
              <div className="demo-visual relative mx-auto w-full max-w-lg">
                <div className="demo-image-frame relative aspect-[4/4.6] overflow-hidden rounded-[2rem] border border-demo-line bg-demo-surface">
                  <img
                    src={template.heroImage}
                    alt={`${heroPhone?.name ?? "Téléphone"} chez ${template.storeName}`}
                    className="h-full w-full object-cover"
                    fetchPriority="high"
                  />
                  <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-demo-line bg-demo-bg/95 p-4 backdrop-blur">
                    <div>
                      <p className="text-xs text-demo-muted">À la une</p>
                      <p className="mt-0.5 font-bold">{heroPhone?.name ?? "Catalogue à venir"}</p>
                    </div>
                    <a
                      href="#stock"
                      aria-label="Voir l’iPhone 15 Pro"
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-demo-accent text-demo-accent-text"
                    >
                      <ArrowUpRight className="size-4" />
                    </a>
                  </div>
                </div>
                <div className="demo-float absolute -left-3 top-8 rounded-2xl border border-demo-line bg-demo-bg p-3 shadow-xl sm:-left-8">
                  <p className="text-[10px] uppercase tracking-widest text-demo-muted">
                    Exemples dès
                  </p>
                  <p className="mt-1 text-lg font-extrabold">
                    {startingPrice === null ? "À venir" : formatPrice(startingPrice)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section id="stock" className="scroll-mt-8 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-demo-muted">
                    Le catalogue
                  </p>
                  <h2 className="font-display text-4xl tracking-tight sm:text-5xl">
                    Trouvez votre prochain mobile.
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-demo-muted">
                  Chaque fiche reprend les informations utiles. La disponibilité se confirme
                  directement avec le vendeur.
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-4 border-y border-demo-line py-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Filtrer par marque">
                  {brands.map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={brand === item}
                      onClick={() => setBrand(item)}
                      className={cn(
                        "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition",
                        brand === item
                          ? "border-demo-accent bg-demo-accent text-demo-accent-text"
                          : "border-demo-line bg-transparent text-demo-muted hover:bg-demo-surface",
                      )}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <label className="relative block lg:w-72">
                  <span className="sr-only">Rechercher un téléphone</span>
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-demo-muted" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Rechercher un modèle…"
                    className="h-11 w-full rounded-full border border-demo-line bg-demo-surface pl-10 pr-4 text-sm text-demo-text outline-none placeholder:text-demo-muted focus:border-demo-accent"
                  />
                </label>
              </div>

              {filteredPhones.length > 0 ? (
                <div className="mt-8 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredPhones.map((phone) => (
                    <ProductCard
                      key={phone.id}
                      phone={phone}
                      storeName={template.storeName}
                      whatsappNumber={template.whatsappNumber}
                      onDetails={() => setSelectedPhone(phone)}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-8 rounded-3xl border border-dashed border-demo-line py-16 text-center">
                  <Search className="mx-auto size-7 text-demo-muted" />
                  <h3 className="mt-4 font-bold">Aucun téléphone trouvé</h3>
                  <p className="mt-2 text-sm text-demo-muted">
                    Essayez une autre marque ou un autre modèle.
                  </p>
                  <button
                    type="button"
                    className="mt-5 text-sm font-bold underline"
                    onClick={() => {
                      setSearch("");
                      setBrand("Tous");
                    }}
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              )}
            </div>
          </section>

          <section
            id="vendeur"
            className="scroll-mt-8 bg-demo-surface px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
          >
            <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              <div className="relative mx-auto w-full max-w-md">
                <div className="grid aspect-square place-items-center rounded-[2rem] border border-demo-line bg-demo-bg">
                  <span className="grid size-32 place-items-center rounded-full bg-demo-accent text-demo-accent-text">
                    <span className="font-display text-5xl" aria-hidden="true">
                      {sellerInitials}
                    </span>
                  </span>
                </div>
                <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-demo-line bg-demo-bg px-4 py-2 text-xs font-bold shadow-lg">
                  <UserRound className="size-4 text-demo-accent" /> Bloc vendeur à personnaliser
                </div>
              </div>
              <div>
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-demo-muted">
                  Derrière {template.storeName}
                </p>
                <h2 className="font-display text-4xl tracking-tight sm:text-5xl">
                  Bonjour, moi c’est {template.seller}.
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-demo-muted">
                  Cette présentation est un exemple. Le nom, les coordonnées et ce texte seront
                  remplacés par les informations réelles de votre boutique lors de la configuration.
                </p>
                <div className="mt-6 flex flex-wrap gap-4 text-sm text-demo-muted">
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="size-4 text-demo-accent" /> {template.location}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="size-4 text-demo-accent" /> Échange direct sur
                    WhatsApp
                  </span>
                </div>
                <Button
                  asChild
                  className="mt-8 h-12 rounded-full bg-demo-accent px-6 text-demo-accent-text hover:bg-demo-accent/85"
                >
                  <a
                    href={createWhatsAppUrl(
                      `Bonjour ${template.seller}, j’aimerais un conseil pour choisir un téléphone.`,
                      template.whatsappNumber,
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Poser une question <ArrowUpRight className="size-4" />
                  </a>
                </Button>
              </div>
            </div>
          </section>

          <section id="contact" className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-7xl rounded-[2rem] bg-demo-text px-6 py-10 text-demo-bg sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-60">
                  Un modèle vous plaît ?
                </p>
                <h2 className="mt-3 max-w-xl font-display text-4xl tracking-tight sm:text-5xl">
                  Parlons disponibilité, sans formulaire compliqué.
                </h2>
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0">
                <Button
                  asChild
                  className="h-12 rounded-full bg-demo-accent px-6 text-demo-accent-text hover:bg-demo-accent/85"
                >
                  <a
                    href={createWhatsAppUrl(
                      `Bonjour ${template.storeName}, je souhaite connaître vos disponibilités.`,
                      template.whatsappNumber,
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle className="size-4" /> WhatsApp
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-12 rounded-full border-demo-bg/30 bg-transparent px-6 text-demo-bg hover:bg-demo-bg/10 hover:text-demo-bg"
                >
                  <a href={template.facebookUrl} target="_blank" rel="noreferrer">
                    <Facebook className="size-4" /> Facebook
                  </a>
                </Button>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-demo-line px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 text-xs text-demo-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              © 2026 {template.storeName} · Boutique de démonstration {data.settings.siteName}
            </p>
            <p>Les stocks et prix affichés sont des exemples.</p>
          </div>
        </footer>
      </div>

      <Dialog
        open={Boolean(selectedPhone)}
        onOpenChange={(open) => !open && setSelectedPhone(null)}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-3xl p-0">
          {selectedPhone && (
            <div className="grid md:grid-cols-2">
              <div className="min-h-72 bg-muted">
                <img
                  src={selectedPhone.image}
                  alt={selectedPhone.name}
                  className="h-full max-h-80 w-full object-cover md:max-h-none"
                />
              </div>
              <div className="p-6 sm:p-8">
                <DialogHeader className="text-left">
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    {selectedPhone.brand} · {selectedPhone.condition}
                  </p>
                  <DialogTitle className="mt-2 font-display text-4xl font-normal">
                    {selectedPhone.name}
                  </DialogTitle>
                  <DialogDescription className="pt-2 text-2xl font-extrabold text-foreground">
                    {formatPrice(selectedPhone.price)}
                  </DialogDescription>
                </DialogHeader>
                <div className="mt-6 grid gap-3 text-sm">
                  <Spec
                    icon={<MonitorSmartphone className="size-4" />}
                    label="Écran"
                    value={selectedPhone.screen}
                  />
                  <Spec
                    icon={<ShieldCheck className="size-4" />}
                    label="Stockage"
                    value={`${selectedPhone.storage} · ${selectedPhone.color}`}
                  />
                  <Spec
                    icon={<Camera className="size-4" />}
                    label="Appareil photo"
                    value={selectedPhone.camera}
                  />
                  <Spec
                    icon={<BatteryCharging className="size-4" />}
                    label="Batterie"
                    value={selectedPhone.battery}
                  />
                </div>
                <Button asChild variant="accent" className="mt-7 h-12 w-full rounded-xl">
                  <a
                    href={createWhatsAppUrl(
                      buildProductMessage(
                        selectedPhone.name,
                        formatPrice(selectedPhone.price),
                        template.storeName,
                      ),
                      template.whatsappNumber,
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle className="size-4" /> Demander la disponibilité
                  </a>
                </Button>
                <p className="mt-3 text-center text-xs text-muted-foreground">
                  Aucun paiement en ligne. Vous échangez directement avec le vendeur.
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ContactDialog
        open={contactOpen}
        onOpenChange={setContactOpen}
        templateName={`Le modèle ${template.name}`}
        siteName={data.settings.siteName}
        whatsappNumber={template.whatsappNumber}
      />
    </div>
  );
}

function ProductCard({
  phone,
  storeName,
  whatsappNumber,
  onDetails,
}: {
  phone: Phone;
  storeName: string;
  whatsappNumber: string;
  onDetails: () => void;
}) {
  return (
    <article className="product-card group">
      <button
        type="button"
        onClick={onDetails}
        className="relative block aspect-[4/4.2] w-full overflow-hidden rounded-2xl border border-demo-line bg-demo-surface text-left"
      >
        <img
          src={phone.image}
          alt={phone.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        {phone.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-demo-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-demo-accent-text">
            {phone.badge}
          </span>
        )}
        <span className="absolute bottom-3 right-3 grid size-10 translate-y-2 place-items-center rounded-full bg-demo-bg text-demo-text opacity-0 shadow-lg transition group-hover:translate-y-0 group-hover:opacity-100">
          <ChevronRight className="size-4" />
        </span>
      </button>
      <div className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-demo-muted">{phone.condition}</p>
            <h3 className="mt-1 text-lg font-bold">{phone.name}</h3>
          </div>
          <span className="shrink-0 text-xs text-demo-muted">{phone.storage}</span>
        </div>
        <p className="mt-3 text-lg font-extrabold">{formatPrice(phone.price)}</p>
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={onDetails}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-full border border-demo-line text-xs font-bold transition hover:bg-demo-surface"
          >
            Voir les détails
          </button>
          <a
            href={createWhatsAppUrl(
              buildProductMessage(phone.name, formatPrice(phone.price), storeName),
              whatsappNumber,
            )}
            target="_blank"
            rel="noreferrer"
            aria-label={`Demander ${phone.name} sur WhatsApp`}
            className="grid size-10 place-items-center rounded-full bg-demo-accent text-demo-accent-text"
          >
            <MessageCircle className="size-4" />
          </a>
        </div>
        <p className="mt-3 text-[11px] text-demo-muted">
          {phone.stock} exemplaires · Disponibilité à confirmer
        </p>
      </div>
    </article>
  );
}

function Spec({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-3 rounded-xl bg-muted p-3">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 font-medium">{value}</p>
      </div>
    </div>
  );
}
