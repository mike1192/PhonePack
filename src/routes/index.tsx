import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Facebook,
  FileSliders,
  LayoutGrid,
  MessageCircle,
  MousePointer2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserRound,
  Wrench,
} from "lucide-react";

import { ContactDialog } from "@/components/ContactDialog";
import { Logo } from "@/components/Logo";
import { TemplatePreview } from "@/components/TemplatePreview";
import { Button } from "@/components/ui/button";
import { createWhatsAppUrl } from "@/lib/contact";
import { formatPrice, templates } from "@/lib/phone-data";
import { usePhonePackData, usePhonePackDataStatus } from "@/lib/admin-store";
import { cn } from "@/lib/utils";

const filters = ["Tous", "Minimal", "Coloré", "Premium", "Sombre"] as const;
const featuredTemplate = templates[0]!;
const templateHighlights: Record<string, string[]> = {
  nova: ["Prix faciles à comparer", "Catalogue épuré", "Contact direct"],
  kiosque: ["Nouveautés mises en avant", "Filtres rapides", "Contact direct"],
  atlas: ["Présentation éditoriale", "Fiches détaillées", "Contact direct"],
  pulse: ["Univers immersif", "Modèles tech mis en avant", "Contact direct"],
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PhonePack — Landing pages pour vendeurs de téléphones" },
      {
        name: "description",
        content:
          "Choisissez votre landing page de vente de téléphones : catalogue, prix, fiches produit, WhatsApp et Facebook, sans paiement en ligne.",
      },
      { property: "og:title", content: "PhonePack — Votre boutique de téléphones, simplifiée" },
      {
        property: "og:description",
        content:
          "Quatre modèles de landing pages pour présenter vos téléphones et recevoir vos clients sur WhatsApp.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: featuredTemplate.heroImage },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: featuredTemplate.heroImage },
    ],
  }),
  component: Index,
});

function Index() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("Tous");
  const [contactOpen, setContactOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("Le pack complet PhonePack");
  const data = usePhonePackData();
  const { loading, error } = usePhonePackDataStatus();
  const siteName = data.settings.siteName || "PhonePack";

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      document.title = `${siteName} — Landing pages pour vendeurs de téléphones`;
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [siteName]);
  const featuredPhone = data.phones[0];
  const featuredTemplate = data.templates[0] ?? templates[0]!;

  const visibleTemplates =
    filter === "Tous"
      ? data.templates
      : data.templates.filter((template) => template.category === filter);

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-background text-foreground">
        <p className="text-sm text-muted-foreground">Chargement de PhonePack…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
        <div className="max-w-md text-center">
          <h1 className="font-display text-4xl">Connexion au serveur impossible</h1>
          <p className="mt-3 text-sm text-muted-foreground">{error}</p>
        </div>
      </main>
    );
  }

  function openContact(templateName: string) {
    setSelectedTemplate(templateName);
    setContactOpen(true);
  }

  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <header className="relative z-30 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo name={siteName} />
          <nav
            className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex"
            aria-label="Navigation principale"
          >
            <a href="#modeles" className="transition hover:text-foreground">
              Modèles
            </a>
            <a href="#inclus" className="transition hover:text-foreground">
              Ce qui est inclus
            </a>
            <a href="#accompagnement" className="transition hover:text-foreground">
              Accompagnement
            </a>
          </nav>
          <Button
            variant="default"
            className="h-10 rounded-full px-4 sm:px-5"
            onClick={() => openContact(`Le pack complet ${siteName}`)}
          >
            <span className="hidden sm:inline">Demander le pack</span>
            <span className="sm:hidden">Le pack</span>
            <ArrowUpRight className="size-4" />
          </Button>
        </div>
      </header>

      <main>
        <section className="hero-grid relative border-b border-border">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:py-24">
            <div className="relative z-10">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold shadow-sm">
                <Sparkles className="size-3.5 text-primary" />
                Le pack des vendeurs de téléphones
                <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] text-accent-foreground">
                  4 modèles
                </span>
              </div>
              <h1 className="max-w-3xl font-display text-[3.55rem] leading-[0.92] tracking-[-0.035em] sm:text-7xl lg:text-[5.6rem]">
                Votre stock mérite mieux qu’un simple{" "}
                <em className="font-normal text-primary">statut.</em>
              </h1>
              <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Présentez vos téléphones avec leurs prix et leurs détails. Vos clients vous
                contactent sur WhatsApp ou Facebook, et vous gardez la main sur la vente.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild variant="accent" size="lg" className="h-13 rounded-full px-6">
                  <a href="#modeles">
                    Explorer les modèles <ArrowRight className="size-4" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-13 rounded-full bg-card px-6"
                >
                  <Link to="/modeles/$templateId" params={{ templateId: "nova" }}>
                    Voir une démo <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5 text-primary" /> Aucun paiement en ligne
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5 text-primary" /> Adapté au mobile
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5 text-primary" /> Prêt à personnaliser
                </span>
              </div>
            </div>

            <div className="hero-visual relative mx-auto w-full max-w-[31rem] lg:mx-0">
              <div className="hero-orbit" aria-hidden="true" />
              <div className="hero-phone relative mx-auto w-[78%] max-w-[20rem] rounded-[2.7rem] border-[7px] border-primary bg-background p-2 shadow-2xl">
                <div className="overflow-hidden rounded-[2rem] border border-border bg-background">
                  <div className="flex h-8 items-center justify-between px-4 text-[8px] font-bold">
                    <span>9:41</span>
                    <span className="h-2 w-12 rounded-full bg-primary" />
                    <span>5G</span>
                  </div>
                  <div className="flex items-center justify-between px-4 pb-3 pt-2">
                    <span className="text-xs font-extrabold">nova.</span>
                    <span className="grid size-6 place-items-center rounded-full bg-secondary">
                      <UserRound className="size-3" />
                    </span>
                  </div>
                  <div className="px-4">
                    <p className="font-display text-[1.7rem] leading-none">
                      Le bon mobile.
                      <br />
                      <em>Au bon prix.</em>
                    </p>
                    <div className="relative mt-4 aspect-[4/3.4] overflow-hidden rounded-2xl bg-muted">
                      {featuredPhone ? (
                        <>
                          <img
                            src={featuredPhone.image}
                            alt={`${featuredPhone.name} présenté dans une landing page ${siteName}`}
                            className="h-full w-full object-cover"
                            fetchPriority="high"
                          />
                          <span className="absolute left-3 top-3 rounded-full bg-accent px-2 py-1 text-[7px] font-bold text-accent-foreground">
                            {featuredPhone.badge ?? "À LA UNE"}
                          </span>
                        </>
                      ) : (
                        <div className="grid h-full place-items-center px-4 text-center text-[10px] font-bold text-muted-foreground">
                          Votre catalogue apparaîtra ici.
                        </div>
                      )}
                    </div>
                    <div className="flex items-start justify-between gap-3 py-3">
                      <div>
                        <p className="text-xs font-bold">
                          {featuredPhone?.name ?? "Catalogue à venir"}
                        </p>
                        <p className="mt-1 text-[9px] text-muted-foreground">
                          {featuredPhone
                            ? `${featuredPhone.storage} · ${featuredPhone.color}`
                            : "Ajoutez votre premier produit"}
                        </p>
                      </div>
                      <p className="text-right text-xs font-extrabold">
                        {featuredPhone ? formatPrice(featuredPhone.price) : "—"}
                      </p>
                    </div>
                    <div className="mb-2 flex h-9 items-center justify-center gap-2 rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      <MessageCircle className="size-3" /> Demander sur WhatsApp
                    </div>
                  </div>
                </div>
              </div>
              <div className="hero-note absolute -left-1 bottom-16 flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-xl sm:left-0">
                <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <MessageCircle className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-bold">Nouveau contact</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    « Est-il disponible ? »
                  </p>
                </div>
              </div>
              <div className="absolute -right-1 top-14 rotate-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-lg sm:right-0">
                <p className="text-[9px] uppercase tracking-widest text-muted-foreground">
                  Simple à gérer
                </p>
                <p className="mt-1 text-xs font-bold">Prix · Stock · Contact</p>
              </div>
            </div>
          </div>
        </section>

        <section
          className="bg-primary py-5 text-primary-foreground"
          aria-label="Avantages principaux"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 text-xs font-semibold sm:justify-between sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2">
              <Smartphone className="size-4 text-accent" /> Catalogue de téléphones
            </span>
            <span className="inline-flex items-center gap-2">
              <FileSliders className="size-4 text-accent" /> Fiches détaillées
            </span>
            <span className="inline-flex items-center gap-2">
              <MessageCircle className="size-4 text-accent" /> Contact WhatsApp
            </span>
            <span className="inline-flex items-center gap-2">
              <Facebook className="size-4 text-accent" /> Contact Facebook
            </span>
          </div>
        </section>

        <section id="modeles" className="scroll-mt-10 px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="section-kicker">La collection</p>
                <h2 className="mt-4 max-w-2xl font-display text-5xl leading-[0.98] tracking-tight sm:text-6xl">
                  Un style pour chaque façon de vendre.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                Testez les boutiques, comparez leur style sur ordinateur ou mobile, puis demandez la
                configuration du modèle qui correspond à votre activité.
              </p>
            </div>
            <div className="mt-9 flex gap-2 overflow-x-auto pb-2" aria-label="Filtrer les modèles">
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={filter === item}
                  onClick={() => setFilter(item)}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition",
                    filter === item
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:bg-secondary",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {visibleTemplates.map((template) => (
                <article
                  key={template.id}
                  className="template-card group rounded-[1.75rem] border border-border bg-card p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <TemplatePreview template={template} />
                  <div className="p-4 pb-3 sm:p-5 sm:pb-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                          Modèle 0{data.templates.indexOf(template) + 1} · {template.category}
                        </p>
                        <h3 className="mt-2 font-display text-4xl">
                          {template.name}
                          <span className="text-primary">.</span>
                        </h3>
                      </div>
                      <Link
                        to="/modeles/$templateId"
                        params={{ templateId: template.id }}
                        aria-label={`Ouvrir la boutique démo ${template.name}`}
                        className="grid size-10 shrink-0 place-items-center rounded-full border border-border transition hover:bg-accent"
                      >
                        <ArrowUpRight className="size-4" />
                      </Link>
                    </div>
                    <p className="mt-3 min-h-10 text-sm leading-relaxed text-muted-foreground">
                      {template.description}
                    </p>
                    <ul
                      className="mt-4 flex flex-wrap gap-2"
                      aria-label={`Points forts du modèle ${template.name}`}
                    >
                      {(
                        templateHighlights[template.id] ?? [
                          "Aperçu responsive",
                          "Catalogue personnalisable",
                          "Contact direct",
                        ]
                      ).map((highlight) => (
                        <li
                          key={highlight}
                          className="rounded-full border border-border bg-background px-2.5 py-1 text-[10px] font-semibold text-muted-foreground"
                        >
                          {highlight}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                      <Button
                        asChild
                        variant="outline"
                        className="h-10 flex-1 rounded-full bg-transparent"
                      >
                        <Link to="/modeles/$templateId" params={{ templateId: template.id }}>
                          Tester la boutique
                        </Link>
                      </Button>
                      <Button
                        variant="default"
                        className="h-10 flex-1 rounded-full"
                        onClick={() => openContact(`Le modèle ${template.name}`)}
                      >
                        Demander ce modèle
                      </Button>
                    </div>
                    <p className="mt-3 text-center text-[11px] text-muted-foreground">
                      Démo interactive · produits et coordonnées à remplacer
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="inclus"
          className="scroll-mt-10 border-y border-border bg-secondary/55 px-4 py-20 sm:px-6 sm:py-24 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="section-kicker">Dans chaque modèle</p>
              <h2 className="mt-4 font-display text-5xl leading-none tracking-tight sm:text-6xl">
                Tout pour rassurer. Rien pour compliquer.
              </h2>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Feature
                icon={<LayoutGrid />}
                number="01"
                title="Votre catalogue"
                text="iPhone, Samsung, Google Pixel et autres modèles, avec prix, capacité, état et disponibilité."
              />
              <Feature
                icon={<Smartphone />}
                number="02"
                title="Des fiches utiles"
                text="Écran, appareil photo, batterie et stockage : vos clients trouvent les détails avant de vous écrire."
              />
              <Feature
                icon={<MessageCircle />}
                number="03"
                title="WhatsApp au centre"
                text="Chaque téléphone peut déclencher une conversation avec un message déjà préparé pour le vendeur."
              />
              <Feature
                icon={<UserRound />}
                number="04"
                title="Le visage du vendeur"
                text="Une section présente votre nom, votre activité et votre localisation pour créer une relation de confiance."
              />
              <Feature
                icon={<MousePointer2 />}
                number="05"
                title="Simple sur mobile"
                text="Navigation, filtres et boutons de contact sont pensés pour être utilisés d’une main, sur petit écran."
              />
              <Feature
                icon={<ShieldCheck />}
                number="06"
                title="Zéro paiement en ligne"
                text="Pas de panier ni de carte bancaire : la discussion et la transaction restent entre vous et votre client."
              />
            </div>
          </div>
        </section>

        <section id="fonctionnement" className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p className="section-kicker">Comment ça marche</p>
                <h2 className="mt-4 font-display text-5xl leading-none tracking-tight sm:text-6xl">
                  Du modèle au premier message.
                </h2>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Pas de boutique complexe à administrer. Vous choisissez une base, puis vous la
                  rendez vôtre.
                </p>
              </div>
              <ol className="divide-y divide-border border-y border-border">
                <Step
                  number="01"
                  title="Choisissez votre style"
                  text="Comparez les démos et retenez le modèle qui correspond à votre image."
                />
                <Step
                  number="02"
                  title="Configurez votre boutique"
                  text="Transmettez votre logo, vos coordonnées et vos produits. Le contenu, le délai et le tarif sont confirmés ensemble avant la configuration."
                />
                <Step
                  number="03"
                  title="Recevez les demandes"
                  text="Vos visiteurs consultent votre stock et vous écrivent sur WhatsApp ou Facebook."
                />
              </ol>
            </div>
          </div>
        </section>

        <section id="accompagnement" className="scroll-mt-10 px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
          <div className="service-panel relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground sm:px-10 sm:py-16 lg:px-16">
            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent">
                  <Wrench className="size-4" /> Service en option
                </p>
                <h2 className="mt-5 max-w-2xl font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl">
                  Vous vendez. Je m’occupe du reste.
                </h2>
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-primary-foreground/70 sm:text-base">
                  Confiez-moi la personnalisation, l’ajout de nouveaux téléphones, les changements
                  de prix et les mises à jour de votre landing page. Le périmètre et le tarif sont
                  confirmés avec vous avant le démarrage.
                </p>
                <Button
                  variant="accent"
                  size="lg"
                  className="mt-8 h-12 rounded-full px-6"
                  onClick={() => openContact(`Un modèle ${siteName} avec accompagnement`)}
                >
                  Demander une configuration <ArrowUpRight className="size-4" />
                </Button>
              </div>
              <div className="grid gap-3">
                {[
                  "Personnalisation des couleurs et textes",
                  "Ajout et remplacement des produits",
                  "Mise à jour des prix et du stock",
                  "Modifications à la demande",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 px-4 py-4 text-sm font-medium"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                      <Check className="size-3.5" />
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
          <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="section-kicker">Questions fréquentes</p>
              <h2 className="mt-4 font-display text-5xl leading-none">Avant de choisir.</h2>
            </div>
            <div className="divide-y divide-border border-y border-border">
              <Faq question="Est-ce une boutique avec paiement en ligne ?">
                Non. Les modèles présentent vos produits et facilitent le contact. La vente se
                poursuit directement avec votre client sur WhatsApp ou Facebook.
              </Faq>
              <Faq question="Quand vais-je connaître le tarif ?">
                Le tarif dépend du modèle et de la configuration demandée. Il est précisé dans
                l’échange WhatsApp avant de commencer, sans paiement sur ce site.
              </Faq>
              <Faq question="Puis-je choisir un seul modèle ?">
                Oui. Vous pouvez demander le modèle de votre choix ou le pack complet pour garder
                plusieurs directions sous la main.
              </Faq>
              <Faq question="Puis-je afficher autre chose que des iPhone ?">
                Oui. Le catalogue accepte iPhone, Samsung, Google Pixel et d’autres marques, avec
                leurs propres prix et caractéristiques.
              </Faq>
              <Faq question="Pouvez-vous faire les modifications pour moi ?">
                Oui. La personnalisation et les mises à jour sont proposées en option : précisez ce
                besoin dans votre premier message.
              </Faq>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-accent px-4 py-16 text-accent-foreground sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em]">
                Votre préféré est dans le pack.
              </p>
              <h2 className="mt-3 max-w-3xl font-display text-5xl leading-none tracking-tight sm:text-6xl">
                Quel modèle va présenter votre prochain téléphone ?
              </h2>
            </div>
            <Button
              variant="default"
              size="lg"
              className="h-13 shrink-0 rounded-full px-6"
              onClick={() => openContact(`Le pack complet ${siteName}`)}
            >
              Demander le pack <ArrowUpRight className="size-4" />
            </Button>
          </div>
        </section>
      </main>

      <footer className="bg-primary px-4 py-10 text-primary-foreground sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Logo inverse name={siteName} />
            <p className="mt-3 text-xs text-primary-foreground/60">
              Des landing pages qui lancent la conversation.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="inverse" size="sm" className="rounded-full">
              <a
                href={createWhatsAppUrl(
                  `Bonjour, je souhaite découvrir ${siteName}.`,
                  data.settings.whatsappNumber,
                )}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle /> WhatsApp
              </a>
            </Button>
            <Button asChild variant="inverse" size="sm" className="rounded-full">
              <a href={data.settings.facebookUrl} target="_blank" rel="noreferrer">
                <Facebook /> Facebook
              </a>
            </Button>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-7xl flex-col gap-2 border-t border-primary-foreground/15 pt-5 text-[11px] text-primary-foreground/50 sm:flex-row sm:justify-between">
          <p>© 2026 {siteName}. Tous droits réservés.</p>
          <p>{data.settings.announcement}</p>
        </div>
        {(data.settings.sellerName || data.settings.email) && (
          <div className="mx-auto flex max-w-7xl justify-between gap-3 pt-3 text-[11px] text-primary-foreground/50">
            {data.settings.sellerName && <p>Proposé par {data.settings.sellerName}</p>}
            {data.settings.email && (
              <a href={`mailto:${data.settings.email}`} className="hover:text-primary-foreground">
                {data.settings.email}
              </a>
            )}
          </div>
        )}
      </footer>

      <ContactDialog
        open={contactOpen}
        onOpenChange={setContactOpen}
        templateName={selectedTemplate}
        siteName={siteName}
        whatsappNumber={data.settings.whatsappNumber}
      />
    </div>
  );
}

function Feature({
  icon,
  number,
  title,
  text,
}: {
  icon: React.ReactNode;
  number: string;
  title: string;
  text: string;
}) {
  return (
    <article className="feature-card rounded-3xl border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <span className="grid size-11 place-items-center rounded-2xl bg-secondary text-primary [&_svg]:size-5">
          {icon}
        </span>
        <span className="font-display text-2xl italic text-muted-foreground/60">{number}</span>
      </div>
      <h3 className="mt-7 text-lg font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
    </article>
  );
}

function Step({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <li className="grid gap-3 py-7 sm:grid-cols-[3rem_1fr_auto] sm:items-center">
      <span className="font-display text-3xl italic text-muted-foreground">{number}</span>
      <div>
        <h3 className="font-bold">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
      </div>
      <ChevronRight className="hidden size-5 text-muted-foreground sm:block" />
    </li>
  );
}

function Faq({ question, children }: { question: string; children: React.ReactNode }) {
  return (
    <details className="faq-item group py-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
        <span>{question}</span>
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border transition group-open:rotate-45">
          +
        </span>
      </summary>
      <p className="pt-4 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </details>
  );
}
