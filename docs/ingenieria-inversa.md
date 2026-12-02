# Ingeniería inversa · Loyverse (`https://loyverse.com/es`)

> Historia H1.1. Estudio del sitio de referencia con Chrome DevTools (F12) y comparación con la
> recreación propia **RAFA'S** en la carpeta `clon/`.
>
> Reglas cumplidas: se recrea la experiencia, no la marca; no se recrean pantallas de inicio de sesión
> ni de pago; todos los archivos en `clon/` fueron escritos desde cero.

## 1. Estructura (pestaña Elements)

- **Etiquetas semánticas:** El sitio público utiliza `<header>`, `<nav>`, `<main>` y `<footer>`, pero abusa de múltiples contenedores `<div>` anidados para sus secciones y tarjetas informativas, además de algunos botones implementados como `<a>` sin roles claros.
- **Layout:** Combina `display: flex` en la barra de navegación superior (alineación horizontal de logo y enlaces) y `display: grid` / columnas responsivas en las tarjetas de características y pies de página.

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor en Loyverse | Valor en RAFA'S (`clon/`) |
| --- | --- | --- |
| Color principal | `#4CAF50` (verde corporativo) | `#0D9488` (turquesa) y `#0F172A` (negro) |
| Color de fondo | `#FFFFFF` y `#F5F5F5` | `#F3F4F6` (gris claro elegante) y `#FFFFFF` |
| Tipografía de títulos | `Roboto`, `sans-serif` | `'Segoe UI'`, `system-ui`, `sans-serif` |
| Tipografía de texto | `Roboto`, `sans-serif` | `'Segoe UI'`, `system-ui`, `sans-serif` |
| Tamaño base del texto | `16px` | `16px` |
| Espaciado típico | `16px` – `32px` | `16px` (`1rem`) – `32px` (`2rem`) |
| Radio de bordes | `4px` – `8px` | `8px` – `18px` |

## 3. Red (pestaña Network → Fetch/XHR)

- **Peticiones al cargar:** Carga documentos HTML, hojas de estilo CSS, scripts de analítica y recursos gráficos (imágenes WebP/PNG y fuentes).
- **Formato de datos:** Respuestas en JSON para configuraciones regionales, telemetría y catálogos dinámicos (`Content-Type: application/json`). Ejemplo resumido:
  ```json
  {
    "locale": "es",
    "currency": "USD",
    "status": "ok"
  }
  ```
- **Al filtrar o navegar:** En la recreación `clon/`, el filtrado del catálogo y la búsqueda por código hash se resuelven instantáneamente en memoria sobre el estado local sin bloquear la interfaz.

## 4. Estado (pestaña Application)

- **Parámetros en URL:** Parámetros de idioma/campaña y en `RAFA'S` el parámetro `?code=RF-XXXXXX` en `detalle.html` para cargar directamente un producto identificado.
- **Cookies y localStorage:** Loyverse almacena preferencias de idioma, consentimiento de cookies y tokens de analítica. `RAFA'S` guarda el catálogo de productos (`rafas_pos_products_v1`) en `localStorage` para mantener persistencia entre pantallas.

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original (Loyverse) | Mi versión (RAFA'S) |
| --- | --- | --- |
| Rendimiento | **41** (FCP `4.1 s`, LCP `5.3 s`, TBT `2,080 ms`) | **100** (FCP `1.0 s`, LCP `1.0 s`, TBT `0 ms`) |
| Accesibilidad | **91** | **95** |
| Buenas prácticas | **77** | **96** |
| SEO | **100** | **100** |

## 6. Hallazgos (10 observaciones con DevTools)

| # | Hallazgo | Captura |
| --- | --- | --- |
| 1 | Estructura de encabezado con `<header>` y `<nav>` usando Flexbox para alinear el menú. | ![Hallazgo 1](img/01.png) |
| 2 | Exceso de contenedores `<div>` anidados en las secciones de contenido principal. | ![Hallazgo 2](img/02.png) |
| 3 | Adaptación responsiva a 375 px (móvil) con menú colapsable tipo hamburguesa. | ![Hallazgo 3](img/03.png) |
| 4 | Tipografía base calculada en `16px` (`Roboto` / `sans-serif`) inspeccionada en `Computed`. | ![Hallazgo 4](img/04.png) |
| 5 | Paleta de colores original dominada por verde (`#4CAF50`) y fondos claros, con bordes redondeados de `4px–8px`. | ![Hallazgo 5](img/05.png) |
| 6 | Múltiples peticiones en `Network` (scripts de terceros y recursos estáticos al cargar la página). | ![Hallazgo 6](img/06.png) |
| 7 | Inspección de respuestas y cabeceras HTTP (`200 OK`) en recursos de red. | ![Hallazgo 7](img/07.png) |
| 8 | Almacenamiento en `Application` (cookies de seguimiento y preferencias de idioma en `localStorage`). | ![Hallazgo 8](img/08.png) |
| 9 | Reporte inicial de `Lighthouse` mostrando áreas de mejora en rendimiento por scripts externos. | ![Hallazgo 9](img/09.png) |
| 10 | Advertencias de accesibilidad y contraste detectadas en la auditoría de `Lighthouse`. | ![Hallazgo 10](img/10.png) |

## 7. Tres mejoras que hice en mi versión (H1.3)

1. **Contraste y accesibilidad mejorados:** Uso de paleta de alto contraste (negro `#0F172A`, blanco `#FFFFFF` y turquesa `#0D9488`), etiquetas `<label>` explícitas en todos los campos de formulario, `aria-label` y `aria-live` para lectores de pantalla.
2. **Rendimiento sin scripts de terceros:** Eliminación de librerías pesadas y rastreadores externos en `clon/`, logrando carga inmediata con HTML, CSS y JavaScript puro (`< 20 KB` en total).
3. **Flujo directo de ingreso y escaneo:** Pantalla de bienvenida clara con acceso en un clic tanto al formulario de ingreso (con generación automática de hash único) como al lector por cámara con indicador visual de procesamiento.
