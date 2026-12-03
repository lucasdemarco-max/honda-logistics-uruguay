import { useState } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAccess } from "@/lib/auth";
import { OPPORTUNITY_SOURCE_NAME, OPPORTUNITY_SOURCE_PATH, parseOpportunityWorkbook, type OpportunityRow } from "@/lib/opportunities";
import type { Json } from "@/integrations/supabase/types";

const BATCH_SIZE = 100;

/** Only administrators can publish a new batch. The old catalog remains active until commit. */
export function OpportunitiesExcelImport() {
  const { data: access } = useAccess();
  const [name, setName] = useState("");
  const [rows, setRows] = useState<OpportunityRow[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  if (!access?.isAdmin) return null;

  async function chooseFile(file: File) {
    setRows([]); setSkipped([]); setProgress(0); setName(file.name);
    if (!/\.xlsx?$/i.test(file.name)) {
      toast.error("Seleccioná un archivo Excel .xls o .xlsx.");
      return;
    }
    try {
      const parsed = parseOpportunityWorkbook(await file.arrayBuffer());
      setRows(parsed.rows);
      setSkipped(parsed.skipped);
      toast.success(`Detectados ${parsed.rows.length} repuestos oportunos.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo leer el Excel.");
    }
  }

  async function publish() {
    if (busy || !rows.length) return;
    setBusy(true); setProgress(0);
    try {
      const started = await supabase.rpc("start_opportunity_import", { _source_name: name });
      if (started.error || !started.data) throw started.error ?? new Error("No se pudo iniciar la importación");
      const batch = started.data;
      let sent = 0;
      for (let i=0; i<rows.length; i+=BATCH_SIZE) {
        const part = rows.slice(i, i+BATCH_SIZE);
        const uploaded = await supabase.rpc("add_opportunity_import_rows", {
          _batch: batch, _rows: part as unknown as Json,
        });
        if (uploaded.error) throw uploaded.error;
        sent += part.length;
        setProgress(sent);
      }
      const done = await supabase.rpc("finish_opportunity_import", { _batch: batch });
      if (done.error) throw done.error;
      toast.success(`Se publicaron ${done.data ?? sent} repuestos oportunos. El catálogo anterior fue reemplazado correctamente.`);
      setRows([]); setProgress(0);
    } catch (error) {
      toast.error("No se pudo completar la importación. Los datos publicados anteriormente se conservaron. " +
        (error instanceof Error ? error.message : ""));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border bg-card p-6 shadow-card">
      <div className="flex items-center gap-3">
        <FileSpreadsheet className="h-7 w-7 text-primary" />
        <h2 className="text-xl font-semibold uppercase">Actualizar Repuestos Oportunos</h2>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Archivo de origen: <span className="font-medium">{OPPORTUNITY_SOURCE_NAME}</span>.
        Ruta de referencia: <code>{OPPORTUNITY_SOURCE_PATH}</code>.
        Seleccioná el Excel actualizado y confirmá para sustituir el catálogo anterior.
        La actualización se publica al finalizar todos los lotes.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Input type="file" accept=".xls,.xlsx" className="max-w-md" disabled={busy}
          aria-label="Seleccionar archivo de Repuestos Oportunos"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void chooseFile(file);
            event.target.value = "";
          }} />
        {rows.length>0 && (
          <Button disabled={busy} type="button" onClick={() => void publish()}>
            <Upload className="mr-2 h-4 w-4" />
            {busy ? `Cargando ${progress} de ${rows.length}…` : `Publicar ${rows.length} repuestos`}
          </Button>
        )}
      </div>
      {name && <p className="mt-3 text-sm">Archivo seleccionado: {name}. {rows.length} filas válidas. {skipped.length} omitidas.</p>}
      {skipped.length>0 && <p className="mt-2 text-xs text-orange-700" role="status">Revisá el origen: {skipped.slice(0,3).join(" • ")} {skipped.length>3 ? "…" : ""}</p>}
      <p className="mt-3 text-xs text-muted-foreground">
        La gestión del Excel requiere autorización administrativa. La consulta pública de ofertas no requiere iniciar sesión.
      </p>
    </section>
  );
}
