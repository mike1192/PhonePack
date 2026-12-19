import { useEffect, useState } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";

import { PhoneStore } from "@/components/PhoneStore";
import { usePhonePackData, usePhonePackDataStatus } from "@/lib/admin-store";

export const Route = createFileRoute("/modeles/$templateId")({
  loader: ({ params }) => params.templateId,
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData ?? "Modèle"} — Démo PhonePack` },
      {
        name: "description",
        content: `Découvrez la landing page ${loaderData ?? "PhonePack"} : catalogue de téléphones, prix, fiches détaillées et contact WhatsApp.`,
      },
      { property: "og:title", content: `${loaderData ?? "Modèle"} — Démo PhonePack` },
      {
        property: "og:description",
        content:
          "Une landing page de vente de téléphones avec contact direct sur WhatsApp et Facebook.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TemplateDemo,
});

function TemplateDemo() {
  const templateId = Route.useLoaderData();
  const data = usePhonePackData();
  const { loading, error } = usePhonePackDataStatus();
  const [ready, setReady] = useState(false);
  const template = data.templates.find((item) => item.id === templateId);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!template) return undefined;
    const timeoutId = window.setTimeout(() => {
      document.title = `${template.name} — Démo ${data.settings.siteName}`;
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [data.settings.siteName, template]);

  if (!template) {
    if (loading || !ready) {
      return (
        <main className="grid min-h-screen place-items-center bg-background text-foreground">
          <p className="text-sm text-muted-foreground">Chargement du modèle…</p>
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
    throw notFound();
  }

  return <PhoneStore template={template} />;
}
