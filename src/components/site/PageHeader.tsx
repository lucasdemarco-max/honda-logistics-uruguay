import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, description, children, image, imageAlt }: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  image?: string;
  imageAlt?: string;
}) {
  return (
    <section className="border-b bg-ink text-ink-foreground">
      <div className={`mx-auto max-w-7xl gap-8 px-4 py-10 sm:px-6 md:py-14 lg:px-8 ${image ? "grid items-center lg:grid-cols-[1fr_1.12fr]" : ""}`}>
        <div>
          {eyebrow && <p className="eyebrow mb-3 text-primary">{eyebrow}</p>}
          <h1 className="text-4xl font-bold leading-tight text-white md:text-5xl">{title}</h1>
          {description && <p className="mt-4 max-w-2xl text-base text-white">{description}</p>}
          {children && <div className="mt-6">{children}</div>}
        </div>
        {image && (
          <img
            src={image}
            alt={imageAlt || title}
            width={704}
            height={384}
            loading="eager"
            className="aspect-[1408/768] w-full rounded-lg border border-white/20 bg-white object-cover shadow-lg"
          />
        )}
      </div>
    </section>
  );
}
