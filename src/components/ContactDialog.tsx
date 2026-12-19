import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, MessageCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { buildPackMessage, createWhatsAppUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";

interface ContactDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templateName: string;
  siteName?: string;
  whatsappNumber?: string;
}

const services = ["Modèle seul", "Avec personnalisation et mises à jour"] as const;

export function ContactDialog({
  open,
  onOpenChange,
  templateName,
  siteName = "PhonePack",
  whatsappNumber = "",
}: ContactDialogProps) {
  const [customerName, setCustomerName] = useState("");
  const [service, setService] = useState<(typeof services)[number]>(services[0]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = buildPackMessage(templateName, service, customerName, siteName);
    window.open(createWhatsAppUrl(message, whatsappNumber), "_blank", "noopener,noreferrer");
    toast.success("Votre message est prêt dans WhatsApp.");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden rounded-3xl p-0">
        <DialogHeader className="bg-primary p-6 text-left text-primary-foreground sm:p-7">
          <span className="mb-3 grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
            <MessageCircle className="size-5" />
          </span>
          <DialogTitle className="font-display text-3xl font-normal">
            Parlons de votre projet
          </DialogTitle>
          <DialogDescription className="text-primary-foreground/70">
            {templateName} · Réponse et tarif directement sur WhatsApp
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
          <div className="space-y-2">
            <label htmlFor="customer-name" className="text-sm font-semibold">
              Votre prénom <span className="font-normal text-muted-foreground">(facultatif)</span>
            </label>
            <input
              id="customer-name"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Ex. Junior"
              className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold">Ce qu’il vous faut</legend>
            <div className="grid gap-2">
              {services.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={service === item}
                  onClick={() => setService(item)}
                  className={cn(
                    "flex min-h-12 items-center justify-between rounded-xl border px-4 text-left text-sm transition",
                    service === item
                      ? "border-primary bg-secondary font-semibold"
                      : "border-border hover:bg-muted",
                  )}
                >
                  {item}
                  {service === item && <Check className="size-4 text-primary" />}
                </button>
              ))}
            </div>
          </fieldset>
          <Button type="submit" variant="accent" size="lg" className="h-12 w-full rounded-xl">
            Continuer sur WhatsApp <ArrowUpRight className="size-4" />
          </Button>
          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            Aucun paiement sur ce site. Le tarif et la suite sont définis avec vous sur WhatsApp.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
