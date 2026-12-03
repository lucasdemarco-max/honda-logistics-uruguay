import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Search, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

interface PublicLine {
  part_number?: string | null;
  sku: string;
  description: string;
  quantity: string;
  document_status: string;
  line_status: string;
  logistics_status: string;
}
interface PublicCase {
  case_min: string;
  model: string | null;
  items: PublicLine[];
}
const show = (value: string | null | undefined) => value?.trim() || "No informado";

export const Route = createFileRoute("/seguimiento")({
  head: () => ({
    meta: [
      { title: "Seguimiento de casos — Honda Logistics" },
      { name: "description", content: "Consultá con el número de caso de cinco dígitos el estado logístico de tus repuestos." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Seguimiento,
});

function Seguimiento() {
  const [number, setNumber] = useState("");
  const [record, setRecord] = useState<PublicCase | null>(null);
  const [searched, setSearched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function lookup() {
    if (!/^[0-9]{5}$/.test(number)) { setMessage("Ingresá exactamente cinco dígitos."); return; }
    setBusy(true); setMessage(""); setSearched(false); setRecord(null);
    try {
      const { data, error } = await supabase.rpc("lookup_case_status_public", { _case_min: number });
      if (error) throw error;
      if (data && typeof data === "object" && !Array.isArray(data) && "case_min" in data) {
        setRecord(data as unknown as PublicCase);
      }
      setSearched(true);
    } catch {
      setMessage("No fue posible consultar el estado. Volvé a intentarlo o contactanos.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader image="/images/promos/modulo-04.webp" imageAlt="Imagen 04 · Seguimiento de Casos" eyebrow="Clientes" title="Seguimiento de casos"
        description="Ingresá tu número de caso de cinco dígitos para conocer el estado de los repuestos. No necesitás registrarte ni iniciar sesión." />
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-xl border bg-card p-6 shadow-card">
          <form onSubmit={(e) => { e.preventDefault(); void lookup(); }}>
            <label htmlFor="case-number" className="text-base font-semibold">Número de caso (5 dígitos)</label>
            <div className="mt-3 flex max-w-lg flex-col gap-3 sm:flex-row">
              <Input id="case-number" value={number} maxLength={5} inputMode="numeric" pattern="[0-9]{5}"
                autoComplete="off" placeholder="Ej.: 01043"
                onChange={(e) => {setNumber(e.target.value.replace(/\D/g, "").slice(0,5));setSearched(false);}}
                required />
              <Button type="submit" disabled={number.length !== 5 || busy}>
                <Search className="mr-2 h-4 w-4" /> {busy ? "Consultando…" : "Consultar caso"}
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Utilizá los cinco dígitos de Caso Min, incluidos los ceros iniciales.</p>
          </form>
          {message && <p role="alert" className="mt-4 text-sm text-destructive">{message}</p>}
          {searched && !record && (
            <p role="status" className="mt-4 rounded-lg bg-muted p-4 text-sm">
              No encontramos un caso con ese número. Comprobá los cinco dígitos e intentá nuevamente.
            </p>
          )}
        </section>

        {record && (
          <>
            <section className="rounded-xl border bg-card p-6 shadow-card">
              <div className="flex items-center gap-3">
                <ClipboardList className="h-7 w-7 text-primary" />
                <h2 className="text-2xl font-semibold uppercase">Datos del caso</h2>
              </div>
              <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="border-b pb-3"><dt className="text-sm text-muted-foreground">Número de caso</dt>
                  <dd className="mt-1 font-semibold">{record.case_min}</dd></div>
                <div className="border-b pb-3"><dt className="text-sm text-muted-foreground">Modelo del vehículo</dt>
                  <dd className="mt-1 font-semibold">{show(record.model)}</dd></div>
              </dl>
              <div className="mt-5 flex items-start gap-3 rounded-lg bg-muted p-4 text-sm">
                <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
                El seguimiento público muestra los estados de los repuestos. Los datos personales,
                el número completo de chasis y los documentos asociados no se publican.
              </div>
            </section>
            <section>
              <h2 className="mb-4 text-2xl font-semibold uppercase">Repuestos involucrados ({record.items?.length ?? 0})</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {(record.items ?? []).map((line, idx) => (
                  <article key={`${line.sku}-${idx}`} className="rounded-xl border bg-card p-5 shadow-card">
                    <div className="flex flex-wrap justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-xs font-bold uppercase text-primary">Nro. de Pieza</span>
                        <p className="break-all font-mono font-semibold">{show(line.part_number)}</p>
                        <span className="mt-2 block text-xs font-semibold uppercase text-muted-foreground">Código SKU</span>
                        <p className="break-all font-mono text-sm">{show(line.sku)}</p>
                      </div>
                      <span className="rounded-lg bg-muted px-3 py-1 text-sm font-semibold">Cantidad: {show(line.quantity)}</span>
                    </div>
                    <h3 className="mt-3 font-semibold">{show(line.description)}</h3>
                    <dl className="mt-4 space-y-3 border-t pt-4 text-sm">
                      {([
                        ["Estado del caso", line.document_status],
                        ["Línea del caso", line.line_status],
                        ["Estado logístico", line.logistics_status],
                      ] as const).map(([label,value]) => (
                        <div key={label} className="flex flex-wrap items-start justify-between gap-2">
                          <dt className="text-muted-foreground">{label}</dt>
                          <dd className="font-medium">{show(value)}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </>
  );
}
