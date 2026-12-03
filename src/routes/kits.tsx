import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, PackageSearch } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import kitCatalog from "@/data/kits.json";
import { formatUYU } from "@/lib/format";
import { getHondaProductPhoto } from "@/lib/product-photos";

export const Route = createFileRoute("/kits")({
  head: () => ({
    meta: [
      { title: "KITS de servicio y auxiliares por modelo — Honda Logistics" },
      {
        name: "description",
        content: "Elegí el modelo Honda, seleccioná la nomenclatura del kit y consultá cada repuesto con su cantidad y precio final.",
      },
    ],
  }),
  component: Kits,
});

function modelImage(name: string): string {
  const normalized = name
    .replace(/ e:HEV$/i, "")
    .replace(/^CIVIC TYPE R$/i, "type-r")
    .toLowerCase();
  return `/images/models/${normalized}.webp`;
}

function Kits() {
  const [platform, setPlatform] = useState("");
  const [kitIndex, setKitIndex] = useState<number | null>(null);

  const model = kitCatalog.models.find((entry) => entry.name === platform);
  const kit = kitIndex === null ? undefined : model?.kits[kitIndex];

  const kitTotal = useMemo(() => (
    kit?.components.reduce((sum, componentIndex) =>
      sum + (kitCatalog.components[componentIndex]?.finalPrice ?? 0), 0) ?? 0
  ), [kit]);

  const selectModel = (name: string) => {
    setPlatform(name);
    setKitIndex(null);
  };

  return (
    <>
      <PageHeader
        image="/images/promos/modulo-02.webp"
        imageAlt="Imagen 02 · KITS de Repuestos Honda"
        eyebrow="Catálogo Honda Logistics"
        title="KITS"
        description="Seleccioná el modelo, luego la nomenclatura del kit y consultá sus piezas con código, descripción, cantidad por kit y precio final."
      />
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <section aria-labelledby="kit-models-title">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">1</span>
            <div>
              <h2 id="kit-models-title" className="text-2xl font-bold">
                Elegí tu modelo Honda
              </h2>
              <p className="text-sm text-muted-foreground">Modelos disponibles según la columna Plataforma de los archivos originales.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {kitCatalog.models.map(({ name, kits }) => (
              <button
                key={name}
                type="button"
                aria-pressed={platform === name}
                onClick={() => selectModel(name)}
                className={`relative overflow-hidden rounded-lg border bg-white text-center transition hover:border-primary hover:shadow-md ${platform === name ? "border-primary ring-2 ring-primary" : ""}`}
              >
                {platform === name && (
                  <span className="absolute right-2 top-2 z-10 rounded-full bg-primary p-1 text-primary-foreground">
                    <Check className="h-3 w-3" />
                  </span>
                )}
                <img
                  src={modelImage(name)}
                  alt={`Honda ${name}`}
                  width={320}
                  height={180}
                  loading="lazy"
                  className="aspect-video w-full object-contain p-2"
                  onError={(event) => {
                    event.currentTarget.style.visibility = "hidden";
                  }}
                />
                <span className="block border-t px-2 py-2 text-sm font-semibold">{name}</span>
                <span className="block pb-3 text-xs text-muted-foreground">{kits.length} kits</span>
              </button>
            ))}
          </div>
        </section>

        {model && (
          <section aria-labelledby="kit-name-heading" className="rounded-xl border bg-card p-5 shadow-card sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">2</span>
              <div>
                <h2 id="kit-name-heading" className="text-2xl font-bold">
                  Elegí el kit para {model.name}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Seleccioná el valor de la columna «Nomenclatura de Kit». Los años de utilización permiten distinguir variantes.
                </p>
              </div>
            </div>
            <label htmlFor="kit-name" className="mt-5 block text-sm font-semibold">
              Nomenclatura de Kit
            </label>
            <select
              id="kit-name"
              value={kitIndex === null ? "" : String(kitIndex)}
              onChange={(event) => setKitIndex(event.target.value === "" ? null : Number(event.target.value))}
              className="mt-2 w-full max-w-4xl rounded-lg border bg-background px-4 py-3 text-sm"
            >
              <option value="">Seleccioná la nomenclatura del kit</option>
              {(["Servicio", "Auxiliar"] as const).map((kind) => {
                const entries = model.kits.flatMap((item, index) => item.kind === kind ? [{ item, index }] : []);
                return entries.length > 0 ? (
                  <optgroup key={kind} label={kind === "Servicio" ? "Kits de Servicio" : "Kits Auxiliares"}>
                    {entries.map(({ item, index }) => (
                      <option key={index} value={index}>
                        {item.name} · {item.years}
                      </option>
                    ))}
                  </optgroup>
                ) : null;
              })}
            </select>
          </section>
        )}

        {kit && (
          <section aria-labelledby="kit-parts-heading" className="rounded-xl border bg-card p-5 shadow-card sm:p-7" aria-live="polite">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">3</span>
              <div className="min-w-0">
                <h2 id="kit-parts-heading" className="text-2xl font-bold">
                  Repuestos incluidos en el kit
                </h2>
                <p className="mt-1 break-words text-base font-semibold">{kit.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {model?.name} · {kit.kind === "Auxiliar" ? "Kit auxiliar" : "Kit de servicio"} · Años de utilización: {kit.years}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              <div className="hidden grid-cols-[minmax(0,1fr)_110px_160px] gap-4 border-b px-4 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:grid">
                <span>Pieza y descripción</span>
                <span className="text-right">Cantidad por kit</span>
                <span className="text-right">Precio final</span>
              </div>
              <ul className="space-y-3">
                {kit.components.map((componentIndex, rowIndex) => {
                  const part = kitCatalog.components[componentIndex];
                  if (!part) return null;
                  const photo = getHondaProductPhoto(part.code);
                  return (
                    <li key={`${componentIndex}-${rowIndex}`} className="grid gap-3 rounded-lg border bg-background p-4 sm:grid-cols-[minmax(0,1fr)_110px_160px] sm:items-center sm:gap-4">
                      <div className="flex min-w-0 items-center gap-3">
                        {photo ? (
                          <img
                            src={photo.url}
                            alt=""
                            width={60}
                            height={60}
                            loading="lazy"
                            className="h-14 w-14 shrink-0 rounded-md border bg-white object-contain"
                          />
                        ) : (
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-muted">
                            <PackageSearch className="h-6 w-6 text-muted-foreground" aria-hidden />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="break-all font-mono text-xs font-semibold text-primary">{part.code}</p>
                          <p className="mt-1 text-sm font-medium">{part.description || "Descripción no informada"}</p>
                        </div>
                      </div>
                      <div className="sm:text-right">
                        <span className="text-xs text-muted-foreground sm:hidden">Cantidad por kit: </span>
                        <span className="font-semibold tabular-nums">{part.quantity ?? "—"}</span>
                      </div>
                      <div className="sm:text-right">
                        <span className="text-xs text-muted-foreground sm:hidden">Precio final: </span>
                        <span className="font-semibold tabular-nums">{formatUYU(part.finalPrice)}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-4">
              <p className="text-sm text-muted-foreground">
                {kit.components.length} líneas de piezas. El precio final de cada línea se toma directamente del Excel.
              </p>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Total de componentes del kit</p>
                <p className="text-xl font-bold tabular-nums">{formatUYU(kitTotal)}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Verificá compatibilidad y disponibilidad antes de solicitar el kit. Los valores corresponden a la última importación.
            </p>
          </section>
        )}
      </div>
    </>
  );
}
