import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/PageHeader";
import { EmptyState } from "@/components/site/EmptyState";
import { BUSINESS } from "@/lib/business";

export const Route = createFileRoute("/complementos-empresas")({
  head: () => ({
    meta: [
      { title: "Complementos Especiales para Empresas — Honda Logistics" },
      { name: "description", content: "Complementos especiales para flotas y empresas con vehículos Honda. Próxima actualización." },
      { property: "og:title", content: "Complementos Especiales para Empresas — Honda Logistics" },
      { property: "og:description", content: "Sección en preparación para empresas y flotas Honda en Uruguay." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader image="/images/promos/modulo-05.webp" imageAlt="Imagen 05 · Complementos Especiales para Empresas" eyebrow="Empresas" title="Complementos Especiales para Empresas" description="Una sección pensada para empresas y flotas con vehículos Honda." />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          icon={Building2}
          title="Próxima actualización"
          description="Estamos preparando esta sección. Todavía no hay artículos ni precios publicados. Mientras tanto, consultanos por WhatsApp."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild><a href={BUSINESS.whatsapp.url} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden /> WhatsApp {BUSINESS.whatsapp.display}</a></Button>
              <Button asChild variant="outline"><Link to="/">Volver a Inicio</Link></Button>
            </div>
          }
        />
      </div>
    </>
  );
}
