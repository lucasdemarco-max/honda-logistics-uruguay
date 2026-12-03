import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, Search, ShieldCheck } from "lucide-react";
import { useAccess, useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type { CasePartLine } from "@/lib/customer-cases";
import { PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type InternalCase = {
  case_min: string;
  cped: string;
  requester_area: string | null;
  chassis: string | null;
  vehicle_version: string | null;
  lines: Json;
};

const show = (value: unknown) => String(value ?? "").trim() || "No informado";

export const Route = createFileRoute("/seguimiento-interno")({
  head: () => ({
    meta: [
      { title: "Seguimiento interno — Honda Logistics" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
    ],
  }),
  component: SeguimientoInterno,
});

function SeguimientoInterno() {
  const { user, ready } = useAuth();
  const { data: access, isLoading: loadingAccess } = useAccess();
  const [query, setQuery] = useState("");
  const [record, setRecord] = useState<InternalCase | null>(null);
  const [busy, setBusy] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorText, setErrorText] = useState("");
  const isAllowed = Boolean(user && access?.isStaff);

  async function lookup() {
    if (!isAllowed || busy) return;
    const raw = query.trim().replace(/\s+/g, " ");
    if (!raw) return;
    setRecord(null); setErrorText(""); setSearched(false); setBusy(true);
    try {
      // Only authenticated staff can query these values. RLS on the table
      // and the private RPC enforces authorization independently of this UI.
      const digits = /^\d{1,5}$/.test(raw) ? raw.padStart(5, "0") : null;
      if (digits) {
        const result = await supabase.rpc("lookup_customer_case", { _case_min: digits });
        if (result.error) throw result.error;
        const value = result.data;
        if (value && typeof value === "object" && !Array.isArray(value)) {
          setRecord(value as unknown as InternalCase);
        }
      } else {
        const result = await supabase.from("customer_case_imports")
          .select("case_min,cped,requester_area,chassis,vehicle_version,lines")
          .eq("cped", raw).maybeSingle();
        if (result.error) throw result.error;
        setRecord(result.data as InternalCase | null);
      }
      setSearched(true);
    } catch {
      setErrorText("No se pudo realizar la consulta con esta sesión. Revisá permisos o reintentá.");
    } finally {
      setBusy(false);
    }
  }

  const lines = Array.isArray(record?.lines) ? record.lines as unknown as CasePartLine[] : [];

  return (
    <>
      <PageHeader
        image="/images/promos/modulo-04.webp"
        imageAlt="Seguimiento de Casos Honda"
        eyebrow="Uso interno · Acceso restringido"
        title="Seguimiento de casos completo"
        description="Consulta por Caso Min o Nro. de CPED. Información de chasis y pedidos visible únicamente para personal autorizado."
      />
      <main className="mx-auto max-w-5xl space-y-7 px-4 py-9 sm:px-6">
        {!ready || loadingAccess ? (
          <p role="status">Comprobando acceso…</p>
        ) : !isAllowed ? (
          <section className="rounded-xl border bg-card p-6">
            <ShieldCheck className="mb-3 h-8 w-8 text-primary" />
            <h2 className="text-xl font-semibold">Acceso restringido</h2>
            <p className="mt-2 text-muted-foreground">
              Para consultar el número de chasis y el pedido completo necesitás ingresar con una cuenta de Honda habilitada.
            </p>
            <Link to="/auth" className="mt-4 inline-block text-primary underline">Iniciar sesión</Link>
          </section>
        ) : (
          <>
            <section className="rounded-xl border bg-card p-6 shadow-card">
              <form onSubmit={(event) => { event.preventDefault(); void lookup(); }}>
                <label htmlFor="private-case-search" className="block font-semibold">
                  Nro. de caso (Caso Min) o Nro. de CPED
                </label>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <Input
                    id="private-case-search"
                    value={query}
                    onChange={(event) => { setQuery(event.target.value.slice(0, 80)); setSearched(false); }}
                    placeholder="Ej.: 01043 o X 0021 - 00001043"
                    autoComplete="off"
                    required
                  />
                  <Button type="submit" disabled={!query.trim() || busy}>
                    <Search className="mr-2 h-4 w-4" />
                    {busy ? "Consultando…" : "Consultar caso"}
                  </Button>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  La consulta cubre cualquier caso que haya sido cargado desde el Excel original por un administrador.
                </p>
              </form>
              {errorText && <p role="alert" className="mt-4 text-destructive">{errorText}</p>}
              {searched && !record && <p className="mt-4 text-sm text-muted-foreground">
                No se encontró el pedido. Confirmá que el Excel actualizado se haya importado en Administración.
              </p>}
            </section>

            {record && (
              <>
                <section className="rounded-xl border bg-card p-6 shadow-card">
                  <h2 className="flex items-center gap-3 text-xl font-semibold uppercase">
                    <ClipboardList className="h-6 w-6 text-primary" /> Datos del caso
                  </h2>
                  <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                    {([
                      ["Número de Caso (Nro de CPED)", record.cped],
                      ["Área solicitante", record.requester_area],
                      ["Nro. de chasis", record.chassis],
                      ["Modelo completo (Versión)", record.vehicle_version],
                    ] as const).map(([label, value]) => (
                      <div key={label} className="border-b pb-3">
                        <dt className="text-sm text-muted-foreground">{label}</dt>
                        <dd className="mt-1 break-all font-semibold">{show(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
                <section>
                  <h2 className="mb-4 text-xl font-bold uppercase">Piezas del caso ({lines.length})</h2>
                  <ol className="space-y-3">
                    {lines.map((part, index) => (
                      <li key={index} className="rounded-xl border bg-card p-5 shadow-card">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-bold uppercase text-primary">Nro. de pieza</p>
                            <p className="break-all font-mono font-semibold">{show(part.part_number)}</p>
                            <p className="mt-2 text-xs font-semibold uppercase text-muted-foreground">Código SKU</p>
                            <p className="break-all font-mono text-sm">{show(part.sku)}</p>
                          </div>
                          <span className="rounded-lg bg-muted px-3 py-2 text-sm">
                            Cantidad solicitada: {show(part.quantity)}
                          </span>
                        </div>
                        <h3 className="mt-3 font-medium">{show(part.description)}</h3>
                        <dl className="mt-4 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2">
                          <div><dt className="text-muted-foreground">Estado del caso (Estado 01)</dt>
                            <dd className="mt-1 font-semibold">{show(part.line_status)}</dd></div>
                          <div><dt className="text-muted-foreground">Estado logístico (Estado 02)</dt>
                            <dd className="mt-1 font-semibold">{show(part.logistics_status)}</dd></div>
                        </dl>
                      </li>
                    ))}
                  </ol>
                </section>
              </>
            )}
          </>
        )}
      </main>
    </>
  );
}
