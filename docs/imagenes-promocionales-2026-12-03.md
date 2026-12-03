# Identidad visual Honda Logistics — 03/12/2026

## Imágenes asignadas por el usuario

| Módulo | Archivo recibido | Ruta publicada |
|---|---|---|
| Inicio | Fachada/depósito Honda Logistics original del proyecto | `src/assets/honda-logistics-fachada.webp` |
| Catálogo por modelo | `Imagen 01.webp` | `public/images/promos/modulo-01.webp` |
| KITS de repuestos | `Imagen 02.webp` | `public/images/promos/modulo-02.webp` |
| Repuestos Oportunos | `Imagen 03.webp` | `public/images/promos/modulo-03.webp` |
| Seguimiento de Casos | `Imagen 04.webp` | `public/images/promos/modulo-04.webp` |
| Complementos Especiales para Empresas | `Imagen 05.webp` | `public/images/promos/modulo-05.webp` |

Las imágenes de módulos se entregaron como WebP. Para el sitio web se guardaron versiones optimizadas de 480×262 px conservando el diseño proporcionado; la versión HTML descargable conserva sus imágenes originales de 1408×768 px. `Imagen 06 Vacia.webp` y `Imagen 07 Bienvenidos.webp` se guardaron como opciones de referencia en el paquete descargable, no como diapositivas adicionales.

El carrusel de Inicio muestra primero la fotografía original del depósito y luego las cinco promociones en el mismo orden. También se reutilizan en las tarjetas de la portada y en las cabeceras de los cinco módulos. El logotipo oficial de Honda Uruguay con la palabra «Logistics» al lado se implementa en `src/components/site/Logo.tsx`.

## Estado de catálogos y fuentes

La revisión HTML incluye los catálogos existentes y datos de los Excel adjuntos para KITS y Oportunidades. La aplicación conectada todavía debe sincronizar los últimos libros originales para que la vista online use esos mismos datos. La biblioteca local `src/data/kits.json` y la tabla de ofertas en la base conectada no se deben confundir con los datos integrados en la revisión offline. No actualizar datos de clientes mediante ficheros públicos; la fuente de seguimiento de casos es privada.

## Vista preliminar y publicación

El cambio se guardó en GitHub `main` y se sincroniza con Lovable. No publicar automáticamente sin validación en navegador y sin confirmar la carga de datos de las fuentes Excel.
