import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Archive, ClipboardList, PackageSearch, Truck, Landmark, Award, MessageCircle, PackageOpen, Wrench, Building2 } from "lucide-react";
import heroImg from "@/assets/honda-logistics-fachada.webp";
import { Button } from "@/components/ui/button";
import { getCatalogMeta } from "@/lib/public.functions";
import { BUSINESS } from "@/lib/business";

export const catalogMetaQuery = queryOptions({
  queryKey: ["catalog-meta"],
  queryFn: () => getCatalogMeta(),
  staleTime: 5 * 60_000,
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Honda Logistics — Repuestos Honda en Uruguay" },
      { name: "description", content: "Catálogo de repuestos por modelo, kits, oportunidades con stock y seguimiento de casos Honda." },
      { property: "og:title", content: "Honda Logistics — Repuestos Honda en Uruguay" },
      { property: "og:type", content: "website" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogMetaQuery),
  component: Index,
});

const SERVICES = [
  { icon: PackageSearch, title: "Catálogo de repuestos por Modelo", text: "Encontrá repuestos Honda seleccionando primero tu modelo.", to: "/catalogo", cta: "Ver catálogo", image: "/images/promos/modulo-01.webp", alt: "Imagen 01 · Catálogo de Repuestos" },
  { icon: PackageOpen, title: "KITS", text: "Kits de servicio y auxiliares, organizados por modelo.", to: "/kits", cta: "Ver kits", image: "/images/promos/modulo-02.webp", alt: "Imagen 02 · KITS de Repuestos" },
  { icon: Archive, title: "Repuestos Oportunos", text: "Piezas con bonificaciones especiales y stock limitado.", to: "/repuestos-oportunos", cta: "Ver oportunidades", image: "/images/promos/modulo-03.webp", alt: "Imagen 03 · Repuestos Oportunos" },
  { icon: Wrench, title: "Accesorios", text: "Accesorios seleccionados para tu Honda.", to: "/accesorios", cta: "Ver accesorios", image: null, alt: "" },
  { icon: ClipboardList, title: "Seguimiento de Casos", text: "Consultá el estado de cada repuesto con tu número de caso de cinco dígitos.", to: "/seguimiento", cta: "Consultar caso", image: "/images/promos/modulo-04.webp", alt: "Imagen 04 · Seguimiento de Casos" },
  { icon: Award, title: "Marcas Asociadas", text: "Productos complementarios y sus marcas.", to: "/marcas", cta: "Explorar marcas", image: null, alt: "" },
  { icon: Building2, title: "Complementos Especiales para Empresas", text: "Soluciones para empresas. Próximamente incorporaremos novedades.", to: "/complementos-empresas", cta: "Conocer el apartado", image: "/images/promos/modulo-05.webp", alt: "Imagen 05 · Complementos Especiales para Empresas" },
] as const;

const SLIDES = [
  { title: "MANTENÉ TU HONDA ORIGINAL", subtitle: "Repuestos, kits y accesorios para tu Honda en Uruguay.", image: heroImg, alt: "Fachada de Honda Logistics Uruguay", to: "/catalogo" as const, cta: "Elegir modelo Honda" },
  { title: "CATÁLOGO POR MODELO", subtitle: "Elegí tu vehículo y consultá sus repuestos por categoría.", image: "/images/models/civic.webp", alt: "Honda Civic", to: "/catalogo" as const, cta: "Ver modelos" },
  { title: "KITS DE SERVICIO", subtitle: "Kits de mantenimiento y auxiliares por modelo.", image: "/images/models/cr-v.webp", alt: "Honda CR-V", to: "/kits" as const, cta: "Ver kits" },
  { title: "REPUESTOS OPORTUNOS", subtitle: "Ofertas por modelo y módulo, hasta consumir stock.", image: "/images/products/15400-rta-003.webp", alt: "Repuesto Honda", to: "/repuestos-oportunos" as const, cta: "Ver oportunidades" },
  { title: "SEGUIMIENTO DE CASOS", subtitle: "Conocé el estado de los repuestos de tu pedido sin iniciar sesión.", image: "/images/models/hr-v.webp", alt: "Honda HR-V", to: "/seguimiento" as const, cta: "Consultar caso" },
  { title: "COMPLEMENTOS PARA EMPRESAS", subtitle: "Un nuevo espacio que iremos completando.", image: "/images/models/ridgeline.webp", alt: "Honda Ridgeline", to: "/complementos-empresas" as const, cta: "Conocer más" },
];

function Index() {
  const [active, setActive] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const slide = SLIDES[active]!;
  const move = (direction: number) => setActive((current) => (current + direction + SLIDES.length) % SLIDES.length);

  return (
    <>
      <section className="relative bg-ink bg-cover bg-center text-white" style={{ backgroundImage: `linear-gradient(105deg, rgba(9,20,32,0.96), rgba(9,20,32,0.79)), url("${heroImg}")` }}>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="eyebrow text-primary">Repuestos · Honda Automóviles · Uruguay</p>
          <div aria-roledescription="carrusel" aria-label="Conocé nuestros módulos" className="mt-5 overflow-hidden rounded-xl border border-white/15 bg-black/30">
            <div
              className="grid min-h-[360px] items-center gap-6 md:grid-cols-2"
              onTouchStart={(event) => setTouchStart(event.touches[0]?.clientX ?? null)}
              onTouchEnd={(event) => {
                if (touchStart === null) return;
                const delta = touchStart - (event.changedTouches[0]?.clientX ?? touchStart);
                if (Math.abs(delta) > 60) move(delta > 0 ? 1 : -1);
                setTouchStart(null);
              }}
            >
              <div className="p-7 sm:p-10">
                <h1 className="text-4xl font-bold uppercase leading-[1.02] text-white md:text-5xl">{slide.title}</h1>
                <p className="mt-5 max-w-md text-lg text-white">{slide.subtitle}</p>
                <Button asChild size="lg" className="mt-7"><Link to={slide.to}>{slide.cta} <ArrowRight /></Link></Button>
              </div>
              <div className="flex h-[250px] items-center justify-center bg-white p-1 md:h-[380px]">
                <img src={slide.image} alt={slide.alt} className="h-full w-full object-contain" loading={active ? "lazy" : "eager"} />
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/20 px-4 py-3">
              <button type="button" aria-label="Imagen anterior" onClick={() => move(-1)} className="rounded-full border border-white/40 p-2 text-white hover:bg-white/15"><ArrowLeft className="h-5 w-5" /></button>
              <div className="flex items-center gap-2">
                {SLIDES.map((item, index) => (
                  <button key={item.title} type="button" onClick={() => setActive(index)}
                    aria-label={`Mostrar ${item.title}`} aria-current={active === index ? "true" : undefined}
                    className={`h-2.5 w-2.5 rounded-full transition-colors ${active === index ? "bg-primary" : "bg-white/50 hover:bg-white"}`} />
                ))}
              </div>
              <button type="button" aria-label="Imagen siguiente" onClick={() => move(1)} className="rounded-full border border-white/40 p-2 text-white hover:bg-white/15"><ArrowRight className="h-5 w-5" /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="mb-5 text-3xl font-bold uppercase">Nuestros servicios y catálogos</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((item) => (
            <Link key={item.to} to={item.to} className="group flex flex-col rounded-lg border bg-card p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift">
              {item.image ? (
                <img src={item.image} alt={item.alt} className="mb-4 aspect-[1408/768] w-full rounded-md object-cover" loading="lazy" width={704} height={384} />
              ) : (
                <item.icon className="h-8 w-8 text-primary" aria-hidden />
              )}
              <h3 className="mt-4 text-xl font-semibold uppercase">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{item.text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">{item.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section id="whatsapp" className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-6 shadow-card">
          <div><h2 className="text-2xl font-semibold uppercase">WhatsApp</h2><p className="mt-1 text-muted-foreground">Consultanos por repuestos, disponibilidad y compatibilidad.</p></div>
          <Button asChild size="lg" variant="outline">
            <a href={BUSINESS.whatsapp.url} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden /> Chatear al {BUSINESS.whatsapp.display}</a>
          </Button>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-xl bg-ink p-8 text-white md:grid-cols-2 md:p-10">
          <div className="flex gap-4"><Truck className="h-8 w-8 shrink-0 text-primary" /><div><h3 className="text-xl font-semibold uppercase text-white">Envíos en Uruguay</h3><p className="mt-1 text-sm text-white">Envíos a todo el país o retiro a coordinar. La modalidad y el costo se confirman con cada pedido.</p></div></div>
          <div className="flex gap-4"><Landmark className="h-8 w-8 shrink-0 text-primary" /><div><h3 className="text-xl font-semibold uppercase text-white">Formas de pago</h3><p className="mt-1 text-sm text-white">Online mediante transferencia bancaria. Tarjetas de crédito o débito únicamente en el local.</p></div></div>
        </div>
      </section>
    </>
  );
}
