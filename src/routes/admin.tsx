import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Archive,
  ArrowLeft,
  Boxes,
  Check,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  PackagePlus,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";

import { Logo } from "@/components/Logo";
import { AdminPhoneScene } from "@/components/AdminPhoneScene";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  defaultSettings,
  resetPhonePackData,
  savePhonePackData,
  usePhonePackData,
  usePhonePackDataStatus,
  verifyAdminPassword,
} from "@/lib/admin-store";
import { type Phone, type PhoneTemplate } from "@/lib/phone-data";
import { toast } from "sonner";

type AdminTab = "overview" | "phones" | "templates" | "settings";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Administration — PhonePack" }] }),
  component: AdminPage,
});

const emptyPhone: Phone = {
  id: "",
  name: "",
  brand: "iPhone",
  price: 0,
  image: "",
  storage: "",
  screen: "",
  camera: "",
  battery: "",
  condition: "Neuf · Garantie 12 mois",
  color: "",
  stock: 0,
};

const emptyTemplate: PhoneTemplate = {
  id: "",
  name: "",
  category: "Minimal",
  description: "",
  storeName: "",
  seller: "",
  location: "",
  whatsappNumber: "",
  facebookUrl: "",
  theme: "theme-nova",
  headline: "",
  highlightedWord: "",
  heroImage: "",
};

function AdminPage() {
  const data = usePhonePackData();
  const { loading, error } = usePhonePackDataStatus();
  const [authenticated, setAuthenticated] = useState(false);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [phoneEditor, setPhoneEditor] = useState<Phone | null>(null);
  const [templateEditor, setTemplateEditor] = useState<PhoneTemplate | null>(null);
  const [adminPassword, setAdminPassword] = useState("");

  useEffect(() => {
    const storedPassword = window.sessionStorage.getItem("phonepack-admin-password") ?? "";
    const storedAuth = window.sessionStorage.getItem("phonepack-admin-auth") === "true";
    setAdminPassword(storedPassword);
    setAuthenticated(storedAuth && Boolean(storedPassword));
    const timeoutId = window.setTimeout(() => {
      document.title = `Administration — ${data.settings.siteName}`;
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [data.settings.siteName]);

  const filteredPhones = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.phones.filter((phone) =>
      `${phone.name} ${phone.brand} ${phone.storage}`.toLowerCase().includes(query),
    );
  }, [data.phones, search]);

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#17372b] text-white">
        <p className="text-sm text-white/70">Chargement de l’administration…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#17372b] px-4 text-white">
        <div className="max-w-md text-center">
          <h1 className="font-display text-4xl">Serveur indisponible</h1>
          <p className="mt-3 text-sm text-white/70">{error}</p>
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <AdminLogin
        siteName={data.settings.siteName}
        onSuccess={(password) => {
          setAdminPassword(password);
          window.sessionStorage.setItem("phonepack-admin-password", password);
          setAuthenticated(true);
        }}
      />
    );
  }

  async function savePhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!phoneEditor) return;
    const normalized = {
      ...phoneEditor,
      id:
        phoneEditor.id ||
        `${phoneEditor.name}-${phoneEditor.storage}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
    };
    const exists = data.phones.some((phone) => phone.id === normalized.id);
    await savePhonePackData(
      {
        ...data,
        phones: exists
          ? data.phones.map((phone) => (phone.id === normalized.id ? normalized : phone))
          : [...data.phones, normalized],
      },
      adminPassword,
    );
    setPhoneEditor(null);
    toast.success(exists ? "Produit mis à jour." : "Produit ajouté.");
  }

  async function deletePhone(id: string) {
    if (!window.confirm("Supprimer définitivement ce produit ?")) return;
    await savePhonePackData(
      { ...data, phones: data.phones.filter((phone) => phone.id !== id) },
      adminPassword,
    );
    toast.success("Produit supprimé.");
  }

  async function saveTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!templateEditor) return;
    const normalized = {
      ...templateEditor,
      id:
        templateEditor.id ||
        templateEditor.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
    };
    const exists = data.templates.some((template) => template.id === normalized.id);
    try {
      await savePhonePackData(
        {
          ...data,
          templates: exists
            ? data.templates.map((template) =>
                template.id === normalized.id ? normalized : template,
              )
            : [...data.templates, normalized],
        },
        adminPassword,
      );
      setTemplateEditor(null);
      toast.success(exists ? "Modèle mis à jour." : "Modèle ajouté.");
    } catch (error) {
      console.error("Impossible d’enregistrer le modèle.", error);
      toast.error(error instanceof Error ? error.message : "Impossible d’enregistrer le modèle.");
    }
  }

  const totalStock = data.phones.reduce((sum, phone) => sum + phone.stock, 0);
  const stockValue = data.phones.reduce((sum, phone) => sum + phone.price * phone.stock, 0);

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: "Vue d’ensemble", icon: LayoutDashboard },
    { id: "phones", label: "Produits", icon: Smartphone },
    { id: "templates", label: "Modèles", icon: Boxes },
    { id: "settings", label: "Paramètres", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#f4f6f3] text-[#17372b]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-[#dfe7df] bg-[#17372b] text-white transition-transform lg:translate-x-0 ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-20 items-center justify-between px-6">
          <div className="text-white [&_*]:text-white">
            <Logo inverse name={data.settings.siteName} />
          </div>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-lg lg:hidden"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Fermer le menu"
          >
            <X className="size-5" />
          </button>
        </div>
        <nav className="space-y-1 px-3 py-5" aria-label="Administration">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex h-11 w-full items-center gap-3 rounded-xl px-4 text-sm font-semibold transition duration-200 hover:translate-x-1 ${
                  tab === item.id
                    ? "bg-[#b9df7b] text-[#17372b]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="size-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="absolute inset-x-3 bottom-5">
          <Link
            to="/"
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 text-sm font-semibold text-white/80 transition hover:bg-white/10"
          >
            <ArrowLeft className="size-4" />
            Voir le site
          </Link>
        </div>
      </aside>

      <main className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#dfe7df] bg-[#f4f6f3]/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="grid size-10 place-items-center rounded-xl border border-[#dfe7df] bg-white lg:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu className="size-5" />
            </button>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#748178]">
                Administration
              </p>
              <h1 className="text-lg font-extrabold sm:text-xl">
                {navItems.find((item) => item.id === tab)?.label}
              </h1>
            </div>
          </div>
          <span className="rounded-full border border-[#dfe7df] bg-white px-3 py-1.5 text-xs font-bold text-[#748178]">
            Base de données serveur
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-xl"
            onClick={() => {
              window.sessionStorage.removeItem("phonepack-admin-auth");
              window.sessionStorage.removeItem("phonepack-admin-password");
              setAdminPassword("");
              setAuthenticated(false);
            }}
          >
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Quitter</span>
          </Button>
        </header>

        <div className="mx-auto max-w-[1500px] p-4 sm:p-7 lg:p-9">
          {tab === "overview" && (
            <section key={tab} className="space-y-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-sm font-bold text-[#748178]">
                    Bonjour, bienvenue sur votre espace.
                  </p>
                  <h2 className="mt-1 font-display text-4xl font-normal">Vue d’ensemble</h2>
                </div>
                <Button
                  variant="accent"
                  className="rounded-xl"
                  onClick={() => setPhoneEditor({ ...emptyPhone })}
                >
                  <PackagePlus className="size-4" />
                  Ajouter un produit
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Produits"
                  value={String(data.phones.length)}
                  icon={<Smartphone />}
                />
                <StatCard label="Modèles" value={String(data.templates.length)} icon={<Boxes />} />
                <StatCard label="Unités en stock" value={String(totalStock)} icon={<Archive />} />
                <StatCard
                  label="Valeur du stock"
                  value={`${new Intl.NumberFormat("fr-FR").format(stockValue)} FCFA`}
                  icon={<LayoutDashboard />}
                />
              </div>

              <div className="relative min-h-64 overflow-hidden rounded-[1.75rem] bg-[#17372b] px-6 py-7 text-white sm:px-9 sm:py-9">
                <div className="relative z-10 max-w-md">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b9df7b]">
                    Votre boutique, en mouvement
                  </p>
                  <h3 className="mt-4 font-display text-4xl font-normal leading-tight sm:text-5xl">
                    Gérez votre catalogue avec une vue d’ensemble.
                  </h3>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
                    Produits, modèles et disponibilité — tout est centralisé dans votre espace.
                  </p>
                  <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80">
                    <span className="size-2 rounded-full bg-[#b9df7b] shadow-[0_0_12px_#b9df7b]" />
                    {data.phones.length} produits actifs
                  </div>
                </div>
                <AdminPhoneScene />
              </div>

              <div className="grid gap-6 xl:grid-cols-[1.55fr_0.45fr]">
                <div className="overflow-hidden rounded-2xl border border-[#dfe7df] bg-white">
                  <div className="flex items-center justify-between border-b border-[#e7ece7] px-5 py-4">
                    <div>
                      <h3 className="text-sm font-extrabold">Produits récents</h3>
                      <p className="mt-0.5 text-xs text-[#748178]">Dernières fiches du catalogue</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setTab("phones")}>
                      Voir tout
                    </Button>
                  </div>
                  <ProductTable
                    phones={data.phones.slice(0, 6)}
                    onEdit={setPhoneEditor}
                    onDelete={deletePhone}
                  />
                </div>
                <div className="rounded-2xl bg-[#17372b] p-6 text-white">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b9df7b]">
                    Qualité du catalogue
                  </p>
                  <div className="mt-6 grid size-28 place-items-center rounded-full border-[10px] border-[#b9df7b] bg-white/5">
                    <div className="text-center">
                      <strong className="block text-3xl">
                        {data.phones.length ? "100" : "0"}%
                      </strong>
                      <span className="text-[10px] text-white/60">catalogue</span>
                    </div>
                  </div>
                  <p className="mt-6 text-sm leading-relaxed text-white/65">
                    Gérez les prix, disponibilités, fiches détaillées et modèles depuis cet espace.
                  </p>
                </div>
              </div>
            </section>
          )}

          {tab === "phones" && (
            <section key={tab} className="space-y-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-4xl font-normal">Catalogue</h2>
                  <p className="mt-1 text-sm text-[#748178]">
                    {data.phones.length} produits enregistrés
                  </p>
                </div>
                <Button
                  variant="accent"
                  className="rounded-xl"
                  onClick={() => setPhoneEditor({ ...emptyPhone })}
                >
                  <Plus className="size-4" />
                  Nouveau produit
                </Button>
              </div>
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#748178]" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Rechercher un produit..."
                  className="h-11 rounded-xl bg-white pl-9"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#dfe7df] bg-white">
                <ProductTable
                  phones={filteredPhones}
                  onEdit={setPhoneEditor}
                  onDelete={deletePhone}
                />
              </div>
            </section>
          )}

          {tab === "templates" && (
            <TemplateManager
              onEdit={setTemplateEditor}
              onCreate={() => setTemplateEditor({ ...emptyTemplate })}
              onDelete={async (id) => {
                if (!window.confirm("Supprimer ce modèle ?")) return;
                await savePhonePackData(
                  {
                    ...data,
                    templates: data.templates.filter((template) => template.id !== id),
                  },
                  adminPassword,
                );
                toast.success("Modèle supprimé.");
              }}
            />
          )}

          {tab === "settings" && (
            <SettingsManager
              onSave={async (settings) => {
                await savePhonePackData({ ...data, settings }, adminPassword);
                const nextPassword = settings.adminPassword || adminPassword;
                setAdminPassword(nextPassword);
                window.sessionStorage.setItem("phonepack-admin-password", nextPassword);
                toast.success("Paramètres enregistrés.");
              }}
              onReset={async () => {
                if (!window.confirm("Restaurer toutes les données initiales ?")) return;
                await resetPhonePackData(adminPassword);
                setAdminPassword(defaultSettings.adminPassword);
                window.sessionStorage.setItem(
                  "phonepack-admin-password",
                  defaultSettings.adminPassword,
                );
                toast.success("Données restaurées.");
              }}
            />
          )}
        </div>
      </main>

      {phoneEditor && (
        <PhoneEditor
          phone={phoneEditor}
          onClose={() => setPhoneEditor(null)}
          onSubmit={savePhone}
        />
      )}

      {templateEditor && (
        <TemplateEditor
          template={templateEditor}
          onClose={() => setTemplateEditor(null)}
          onSubmit={(event) => saveTemplate(event)}
        />
      )}
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <article className="admin-stat-card rounded-2xl border border-[#dfe7df] bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#748178]">{label}</p>
          <p className="mt-3 text-2xl font-extrabold tracking-tight">{value}</p>
        </div>
        <span className="grid size-10 place-items-center rounded-xl bg-[#edf3ea] text-[#17372b] [&_svg]:size-5">
          {icon}
        </span>
      </div>
    </article>
  );
}

function ProductTable({
  phones,
  onEdit,
  onDelete,
}: {
  phones: Phone[];
  onEdit: (phone: Phone) => void;
  onDelete: (id: string) => void;
}) {
  if (!phones.length) {
    return (
      <div className="py-16 text-center">
        <Smartphone className="mx-auto size-8 text-[#a8b1aa]" />
        <p className="mt-3 font-bold">Aucun produit trouvé</p>
        <p className="mt-1 text-sm text-[#748178]">
          Modifiez les filtres ou ajoutez un nouveau produit.
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Produit</TableHead>
          <TableHead>Marque</TableHead>
          <TableHead>Prix</TableHead>
          <TableHead>Stock</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {phones.map((phone) => (
          <TableRow key={phone.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <div className="size-11 shrink-0 overflow-hidden rounded-xl bg-[#edf1ec]">
                  {phone.image && (
                    <img src={phone.image} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div>
                  <p className="font-bold">{phone.name}</p>
                  <p className="text-xs text-[#748178]">{phone.storage}</p>
                </div>
              </div>
            </TableCell>
            <TableCell>{phone.brand}</TableCell>
            <TableCell className="font-bold">
              {new Intl.NumberFormat("fr-FR").format(phone.price)} FCFA
            </TableCell>
            <TableCell>
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${phone.stock > 0 ? "bg-[#edf6df] text-[#4e7524]" : "bg-red-50 text-red-700"}`}
              >
                {phone.stock} unités
              </span>
            </TableCell>
            <TableCell>
              <div className="flex justify-end gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onEdit(phone)}
                  aria-label={`Modifier ${phone.name}`}
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(phone.id)}
                  aria-label={`Supprimer ${phone.name}`}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function PhoneEditor({
  phone,
  onClose,
  onSubmit,
}: {
  phone: Phone;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [draft, setDraft] = useState(phone);

  function setField<K extends keyof Phone>(key: K, value: Phone[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle>{phone.id ? "Modifier le produit" : "Nouveau produit"}</DialogTitle>
          <DialogDescription>Ces informations alimentent le catalogue public.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            Object.assign(phone, draft);
            onSubmit(event);
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <Field label="Nom du produit">
            <Input
              required
              value={draft.name}
              onChange={(event) => setField("name", event.target.value)}
            />
          </Field>
          <Field label="Marque">
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={draft.brand}
              onChange={(event) => setField("brand", event.target.value as Phone["brand"])}
            >
              <option>iPhone</option>
              <option>Samsung</option>
              <option>Google</option>
            </select>
          </Field>
          <Field label="Prix (FCFA)">
            <Input
              required
              type="number"
              min="0"
              value={draft.price || ""}
              onChange={(event) => setField("price", Number(event.target.value))}
            />
          </Field>
          <Field label="Stock">
            <Input
              required
              type="number"
              min="0"
              value={draft.stock}
              onChange={(event) => setField("stock", Number(event.target.value))}
            />
          </Field>
          <Field label="Stockage">
            <Input
              value={draft.storage}
              onChange={(event) => setField("storage", event.target.value)}
              placeholder="256 Go"
            />
          </Field>
          <Field label="Couleur">
            <Input
              value={draft.color}
              onChange={(event) => setField("color", event.target.value)}
            />
          </Field>
          <Field label="Écran" className="sm:col-span-2">
            <Input
              value={draft.screen}
              onChange={(event) => setField("screen", event.target.value)}
            />
          </Field>
          <Field label="Appareil photo" className="sm:col-span-2">
            <Input
              value={draft.camera}
              onChange={(event) => setField("camera", event.target.value)}
            />
          </Field>
          <Field label="Batterie" className="sm:col-span-2">
            <Input
              value={draft.battery}
              onChange={(event) => setField("battery", event.target.value)}
            />
          </Field>
          <Field label="État / garantie" className="sm:col-span-2">
            <Input
              value={draft.condition}
              onChange={(event) => setField("condition", event.target.value)}
            />
          </Field>
          <Field label="URL de l’image" className="sm:col-span-2">
            <Input
              value={draft.image}
              onChange={(event) => setField("image", event.target.value)}
              placeholder="https://..."
            />
          </Field>
          <Field label="Badge" className="sm:col-span-2">
            <Input
              value={draft.badge ?? ""}
              onChange={(event) => setField("badge", event.target.value || undefined)}
              placeholder="Nouveau, Populaire..."
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" variant="accent">
              <Check className="size-4" />
              Enregistrer
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid gap-2 text-sm font-bold ${className ?? ""}`}>
      {label}
      {children}
    </label>
  );
}

function AdminLogin({
  siteName,
  onSuccess,
}: {
  siteName: string;
  onSuccess: (password: string) => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const valid = await verifyAdminPassword(value);
      if (!valid) {
        setError("Mot de passe incorrect.");
        return;
      }
      window.sessionStorage.setItem("phonepack-admin-auth", "true");
      onSuccess(value);
    } catch (error) {
      console.error("Impossible de vérifier le mot de passe administrateur.", error);
      setError("Connexion impossible. Vérifiez la connexion au serveur.");
      return;
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#17372b] px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-[1.75rem] bg-white shadow-2xl">
        <div className="border-b border-[#e5ebe5] px-7 py-8 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#edf6e1] text-[#17372b]">
            <LockKeyhole className="size-6" />
          </div>
          <h1 className="mt-5 font-display text-4xl font-normal text-[#17372b]">Administration</h1>
          <p className="mt-2 text-sm text-[#748178]">
            Saisissez votre mot de passe pour accéder à {siteName}.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 px-7 py-7">
          <Field label="Mot de passe">
            <Input
              required
              type="password"
              autoComplete="current-password"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setError("");
              }}
              placeholder="••••••••"
              className="h-12 rounded-xl"
            />
          </Field>
          {error && <p className="text-sm font-bold text-red-600">{error}</p>}
          <Button type="submit" variant="accent" className="h-12 w-full rounded-xl">
            Se connecter
          </Button>
          <Link
            to="/"
            className="block text-center text-sm font-bold text-[#748178] transition hover:text-[#17372b]"
          >
            Retour au site
          </Link>
        </form>
      </div>
    </main>
  );
}

function TemplateManager({
  onEdit,
  onCreate,
  onDelete,
}: {
  onEdit: (template: PhoneTemplate) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}) {
  const data = usePhonePackData();

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-4xl font-normal">Modèles de boutique</h2>
          <p className="mt-1 text-sm text-[#748178]">{data.templates.length} modèles configurés</p>
        </div>
        <Button variant="accent" className="rounded-xl" onClick={onCreate}>
          <Plus className="size-4" />
          Nouveau modèle
        </Button>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {data.templates.map((template) => (
          <article
            key={template.id}
            className="admin-template-card overflow-hidden rounded-2xl border border-[#dfe7df] bg-white"
          >
            <div className="relative h-44 overflow-hidden bg-[#edf1ec]">
              {template.heroImage && (
                <img src={template.heroImage} alt="" className="h-full w-full object-cover" />
              )}
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                {template.category}
              </span>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-3xl font-normal">{template.name}</h3>
                  <p className="mt-1 text-xs font-bold text-[#748178]">{template.storeName}</p>
                </div>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(template)}
                    aria-label={`Modifier ${template.name}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(template.id)}
                    aria-label={`Supprimer ${template.name}`}
                    className="text-red-600"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#748178]">
                {template.description}
              </p>
              <Link
                to="/modeles/$templateId"
                params={{ templateId: template.id }}
                className="mt-5 inline-flex h-10 items-center rounded-xl border border-[#dfe7df] px-4 text-xs font-bold transition hover:bg-[#edf3ea]"
              >
                Voir la démo
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function TemplateEditor({
  template,
  onClose,
  onSubmit,
}: {
  template: PhoneTemplate;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [draft, setDraft] = useState(template);

  function setField<K extends keyof PhoneTemplate>(key: K, value: PhoneTemplate[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle>{template.id ? "Modifier le modèle" : "Nouveau modèle"}</DialogTitle>
          <DialogDescription>
            Configurez l’identité et les informations du vendeur.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            Object.assign(template, draft);
            onSubmit(event);
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <Field label="Nom du modèle">
            <Input
              required
              value={draft.name}
              onChange={(event) => setField("name", event.target.value)}
            />
          </Field>
          <Field label="Catégorie">
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={draft.category}
              onChange={(event) =>
                setField("category", event.target.value as PhoneTemplate["category"])
              }
            >
              <option>Minimal</option>
              <option>Coloré</option>
              <option>Premium</option>
              <option>Sombre</option>
            </select>
          </Field>
          <Field label="Nom de la boutique" className="sm:col-span-2">
            <Input
              value={draft.storeName}
              onChange={(event) => setField("storeName", event.target.value)}
            />
          </Field>
          <Field label="Vendeur">
            <Input
              value={draft.seller}
              onChange={(event) => setField("seller", event.target.value)}
            />
          </Field>
          <Field label="Localisation">
            <Input
              value={draft.location}
              onChange={(event) => setField("location", event.target.value)}
            />
          </Field>
          <Field label="WhatsApp">
            <Input
              value={draft.whatsappNumber}
              onChange={(event) => setField("whatsappNumber", event.target.value)}
              placeholder="225..."
            />
          </Field>
          <Field label="Facebook">
            <Input
              value={draft.facebookUrl}
              onChange={(event) => setField("facebookUrl", event.target.value)}
            />
          </Field>
          <Field label="Titre principal" className="sm:col-span-2">
            <Input
              value={draft.headline}
              onChange={(event) => setField("headline", event.target.value)}
            />
          </Field>
          <Field label="Mot mis en avant">
            <Input
              value={draft.highlightedWord}
              onChange={(event) => setField("highlightedWord", event.target.value)}
            />
          </Field>
          <Field label="Thème">
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={draft.theme}
              onChange={(event) => setField("theme", event.target.value as PhoneTemplate["theme"])}
            >
              <option value="theme-nova">Nova</option>
              <option value="theme-kiosque">Kiosque</option>
              <option value="theme-atlas">Atlas</option>
              <option value="theme-pulse">Pulse</option>
            </select>
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <Textarea
              value={draft.description}
              onChange={(event) => setField("description", event.target.value)}
            />
          </Field>
          <Field label="URL de l’image principale" className="sm:col-span-2">
            <Input
              value={draft.heroImage}
              onChange={(event) => setField("heroImage", event.target.value)}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" variant="accent">
              <Check className="size-4" />
              Enregistrer
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function SettingsManager({
  onSave,
  onReset,
}: {
  onSave: (settings: ReturnType<typeof usePhonePackData>["settings"]) => void;
  onReset: () => void;
}) {
  const data = usePhonePackData();
  const [settings, setSettings] = useState(data.settings);

  useEffect(() => {
    setSettings(data.settings);
  }, [data.settings]);

  return (
    <section className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-4xl font-normal">Paramètres généraux</h2>
        <p className="mt-1 text-sm text-[#748178]">
          Informations utilisées comme paramètres principaux du pack.
        </p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave(settings);
        }}
        className="grid gap-5 rounded-2xl border border-[#dfe7df] bg-white p-5 sm:grid-cols-2 sm:p-7"
      >
        <Field label="Nom du site" className="sm:col-span-2">
          <Input
            value={settings.siteName}
            onChange={(event) => setSettings({ ...settings, siteName: event.target.value })}
          />
        </Field>
        <Field label="Nom d’affichage">
          <Input
            value={settings.sellerName}
            onChange={(event) => setSettings({ ...settings, sellerName: event.target.value })}
          />
        </Field>
        <Field label="E-mail">
          <Input
            type="email"
            value={settings.email}
            onChange={(event) => setSettings({ ...settings, email: event.target.value })}
          />
        </Field>
        <Field label="WhatsApp principal">
          <Input
            value={settings.whatsappNumber}
            onChange={(event) => setSettings({ ...settings, whatsappNumber: event.target.value })}
          />
        </Field>
        <Field label="Facebook principal">
          <Input
            value={settings.facebookUrl}
            onChange={(event) => setSettings({ ...settings, facebookUrl: event.target.value })}
          />
        </Field>
        <Field label="Mot de passe administrateur" className="sm:col-span-2">
          <Input
            type="password"
            minLength={8}
            value={settings.adminPassword}
            onChange={(event) => setSettings({ ...settings, adminPassword: event.target.value })}
          />
        </Field>
        <Field label="Texte du pied de page" className="sm:col-span-2">
          <Textarea
            value={settings.announcement}
            onChange={(event) => setSettings({ ...settings, announcement: event.target.value })}
          />
        </Field>
        <div className="flex flex-wrap justify-between gap-3 sm:col-span-2">
          <Button type="button" variant="outline" onClick={onReset}>
            <RotateCcw className="size-4" />
            Restaurer les données
          </Button>
          <Button type="submit" variant="accent">
            <Check className="size-4" />
            Enregistrer
          </Button>
        </div>
      </form>
    </section>
  );
}
