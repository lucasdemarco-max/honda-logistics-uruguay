import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { formatUYU } from "@/lib/format";
import { AlertCircle, PackageSearch } from "lucide-react";

interface Facet { platform_key: string; platform: string; module: string; total: number }
interface Product {
  platform: string;
  model_year: string;
  part_number: string | null;
  sku: string;
  description: string;
  module: string;
  base_price: number | null;
  discount_pct: number | null;
  final_price: number | null;
  stock: number;
}
interface QueryResult { total: number; items: Product[] }

export const Route = createFileRoute("/repuestos-oportunos")({
  head: () => ({
    meta: [
      { title: "Repuestos Oportunos por modelo — Honda Logistics" },
      { name: "description", content: "Consultá precios, descuentos y stock disponible por modelo y módulo Honda, hasta consumir stock." },
    ],
  }),
  component: RepuestosOportunos,
});

function RepuestosOportunos() {
  const [facets, setFacets] = useState<Facet[]>([]);
  const [platform, setPlatform] = useState("");
  const [module, setModule] = useState("");
  const [page, setPage] = useState(0);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [loadingFacets, setLoadingFacets] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);
  const [error, setError] = useState("");
  const pageSize = 60;

  useEffect(() => {
    let active = true;
    void (async () => {
      const { data, error: problem } = await supabase.rpc("public_opportunity_facets");
      if (!active) return;
      if (problem) setError("No pudimos cargar los repuestos oportunos. Volvé a intentarlo.");
      else setFacets(Array.isArray(data) ? data as unknown as Facet[] : []);
      setLoadingFacets(false);
    })();
    return () => { active = false; };
  }, []);

  const platforms = useMemo(() => {
    const map = new Map<string,string>();
    for (const f of facets) if (!map.has(f.platform_key)) map.set(f.platform_key, f.platform_key);
    return [...map.keys()].sort((a,b) => a.localeCompare(b,"es-UY"));
  }, [facets]);
  const modules = useMemo(() =>
    [...new Set(facets.filter((x) => x.platform_key === platform).map((x) => x.module))]
      .sort((a,b) => a.localeCompare(b,"es-UY")),
    [facets, platform],
  );

  useEffect(() => {
    if (!platform || !module) { setResult(null); return; }
    let active = true;
    setLoadingItems(true);
    setError("");
    void (async () => {
      const { data, error: problem } = await supabase.rpc("public_opportunity_products", {
        _platform: platform,
        _module: module,
        _offset: page*pageSize,
        _limit: pageSize,
      });
      if (!active) return;
      if (problem) setError("No pudimos consultar las ofertas para este módulo.");
      else setResult(data as unknown as QueryResult);
      setLoadingItems(false);
    })();
    return () => { active = false; };
  }, [platform, module, page]);

  return (
    <>
      <PageHeader image="/images/promos/modulo-03.webp" imageAlt="Imagen 03 · Repuestos Oportunos" eyebrow="Catálogo Honda Logistics" title="Repuestos Oportunos"
        description="Encontrá repuestos con descuento especial para tu Honda. Ofertas sujetas a disponibilidad, hasta consumir stock." />
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-xl border bg-card p-5 sm:p-7">
          <h2 className="text-2xl font-semibold uppercase">1. Elegí el modelo Honda</h2>
          {loadingFacets && <p className="mt-3 text-sm text-muted-foreground">Cargando modelos…</p>}
          {!loadingFacets && platforms.length === 0 && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-orange-300 bg-orange-50 p-4 text-sm text-orange-950" role="status">
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
              El catálogo está preparado, pero los datos del Excel todavía deben importarse desde Administración.
            </div>
          )}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {platforms.map((name) => (
              <button key={name} type="button" aria-pressed={platform === name}
                onClick={() => { setPlatform(name); setModule(""); setPage(0); }}
                className={`rounded-lg border px-4 py-4 text-sm font-semibold transition hover:border-primary ${platform === name ? "border-primary bg-primary/10 ring-2 ring-primary" : "bg-background"}`}>
                {name}
              </button>
            ))}
          </div>
        </section>

        {platform && (
          <section className="rounded-xl border bg-card p-5 sm:p-7">
            <h2 className="text-2xl font-semibold uppercase">2. Seleccioná el módulo de {platform}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {modules.map((name) => {
                const count = facets.find((x) => x.platform_key === platform && x.module === name)?.total || 0;
                return (
                  <button key={name} type="button" aria-pressed={module === name}
                    onClick={() => { setModule(name); setPage(0); }}
                    className={`flex items-center justify-between rounded-lg border px-4 py-4 text-left transition hover:border-primary ${module === name ? "border-primary bg-primary/10 ring-2 ring-primary" : "bg-background"}`}>
                    <span className="font-semibold">{name}</span>
                    <span className="ml-3 text-sm text-muted-foreground">{count} piezas</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {module && (
          <section className="space-y-5" aria-label="Repuestos oportunos disponibles">
            <div className="flex items-center justify-between gap-3">
              <div><h2 className="text-2xl font-bold uppercase">3. Repuestos de {platform} · {module}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{result?.total ?? 0} productos</p>
              </div>
              <span className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-bold uppercase text-primary">
                Hasta consumir stock
              </span>
            </div>
            {loadingItems && <p role="status">Cargando repuestos…</p>}
            {error && <p role="alert" className="text-destructive">{error}</p>}
            {!loadingItems && result?.items.length === 0 && (
              <div className="rounded-lg border bg-card p-8 text-center"><PackageSearch className="mx-auto h-8 w-8 text-primary"/><p className="mt-3">No hay repuestos disponibles en este módulo.</p></div>
            )}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {result?.items.map((part) => (
                <article key={part.sku} className="flex flex-col rounded-lg border bg-card p-5 shadow-card">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wide text-primary">SKU {part.sku}</span>
                    <span className={`rounded px-2 py-1 text-xs font-bold ${part.stock > 0 ? "bg-emerald-100 text-emerald-900" : "bg-slate-100 text-slate-700"}`}>
                      Stock disponible: {part.stock}
                    </span>
                  </div>
                  <h3 className="mt-3 min-h-12 font-semibold">{part.description}</h3>
                  {part.part_number && <p className="mt-1 text-xs text-muted-foreground">Nro. de pieza Honda: {part.part_number}</p>}
                  <p className="mt-2 text-sm text-muted-foreground">{part.platform} · Modelo y año: {part.model_year || "No informado"}</p>
                  <div className="mt-4 space-y-3 border-t pt-4 text-sm">
                    <div className="flex justify-between gap-3"><span>Precio base</span><span className="font-semibold line-through">{formatUYU(part.base_price)}</span></div>
                    <div className="flex justify-between gap-3"><span>Descuento</span><span className="font-bold text-primary">{part.discount_pct === null ? "Consultar" : `${part.discount_pct}%`}</span></div>
                    <div className="flex justify-between gap-3 border-t pt-3 text-base"><span className="font-bold">Precio final</span><span className="font-bold">{formatUYU(part.final_price)}</span></div>
                  </div>
                  <p className="mt-auto pt-4 text-xs font-semibold uppercase text-primary">
                    {part.stock > 0 ? "Hasta consumir stock" : "Sin stock disponible"}
                  </p>
                </article>
              ))}
            </div>
            {(result?.total ?? 0) > pageSize && (
              <div className="flex items-center justify-center gap-4">
                <button type="button" disabled={page === 0} onClick={() => setPage((x) => Math.max(0,x-1))}
                  className="rounded-lg border px-4 py-2 disabled:opacity-50">Anterior</button>
                <span className="text-sm">Página {page+1} de {Math.ceil((result?.total ?? 0)/pageSize)}</span>
                <button type="button" disabled={(page+1)*pageSize >= (result?.total ?? 0)}
                  onClick={() => setPage((x) => x+1)} className="rounded-lg border px-4 py-2 disabled:opacity-50">Siguiente</button>
              </div>
            )}
          </section>
        )}
      </div>
    </>
  );
}
