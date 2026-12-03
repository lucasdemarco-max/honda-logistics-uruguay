import { Link } from "@tanstack/react-router";
import { Home, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { useCart } from "@/lib/cart";

/** Top bar shows only Inicio and Carrito. Every module is reached from Inicio or the footer. */
export function SiteHeader() {
  const { totals, hydrated } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b bg-card text-card-foreground">
      <div className="stripe-band h-1 opacity-90" aria-hidden />
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Principal" className="ml-auto flex items-center gap-2">
          <Button asChild size="sm" variant="ghost">
            <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "bg-accent text-accent-foreground" }}>
              <Home aria-hidden /> Inicio
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="relative">
            <Link to="/carrito" aria-label={`Carrito, ${hydrated ? totals.units : 0} artículos`}>
              <ShoppingCart aria-hidden />
              <span>Carrito</span>
              {hydrated && totals.units > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                  {totals.units}
                </span>
              )}
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
