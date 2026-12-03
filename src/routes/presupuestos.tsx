import { createFileRoute, redirect } from "@tanstack/react-router";

// "Presupuestos por chasis" was retired from the public site; the path is kept only
// so old links land on Inicio instead of a not-found page.
export const Route = createFileRoute("/presupuestos")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});
