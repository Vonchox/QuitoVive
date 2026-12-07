# QuitoVive

Agenda cultural independiente de Quito con planes para compartir un día y calcular el presupuesto del grupo. Incluye scraping semanal, transiciones entre páginas y una portada ilustrada en movimiento.

[Ver la demo pública de QuitoVive en GitHub Pages](https://vonchox.github.io/QuitoVive/)

## Desarrollo

Requiere Node.js 22.23.4 o superior. El despliegue utiliza Node.js 24.

```sh
npm ci
npm run dev
npm test
npm run build
```

Astro genera el sitio en `dist/`. `npm run preview` sirve esa compilación localmente en `/QuitoVive/`. Las fichas tienen rutas estáticas y la agenda comparte sus filtros en la URL. Los filtros usan la fecha local de Quito y las sesiones individuales de cada evento. El movimiento respeta la preferencia de movimiento reducido y se puede pausar desde la portada.

GitHub Actions publica en GitHub Pages cuando cambian el código, el contenido o la configuración en `main`. El resultado de cada publicación aparece en el [flujo de publicación](https://github.com/Vonchox/QuitoVive/actions/workflows/pages.yml).

## Google y dominio propio

1. En Google Search Console, crea una propiedad de **Prefijo de la URL** para `https://vonchox.github.io/QuitoVive/` y elige la verificación mediante etiqueta HTML.
2. Copia el valor del atributo `content` de la etiqueta que entrega Google a la variable de repositorio `GOOGLE_SITE_VERIFICATION` en **Settings → Secrets and variables → Actions → Variables**. Tras publicar una compilación con ese valor, pulsa **Verificar** en Search Console.
3. Envía `https://vonchox.github.io/QuitoVive/sitemap.xml` en **Sitemaps**. Desde **Inspección de URLs** solicita la indexación de Inicio y consulta el estado de las guías. El mapa reúne las páginas principales, las guías disponibles y los eventos vigentes.
4. Al comprar un dominio, verifícalo en GitHub Pages, añade el dominio al repositorio, configura el DNS según GitHub y activa HTTPS. Define `QUITOVIVE_SITE_URL` con la URL pública completa, por ejemplo `https://ejemplo.com/`, y vuelve a publicar. La compilación ajusta los enlaces, los recursos, las URLs canónicas, `sitemap.xml` y `robots.txt` a esa dirección. Comprueba en ambos dominios los enlaces de Inicio, Agenda y las fichas.
5. Verifica el dominio propio en Search Console con el registro TXT de Google y envía el mapa con la nueva dirección.

[Configurar el dominio en GitHub Pages](https://docs.github.com/es/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [Verificar la propiedad en Google](https://support.google.com/webmasters/answer/9008080?hl=es)

## Guías de planes

Edita las rutas revisadas en `src/lib/guides.ts`. Cada parada incluye un punto de llegada, indicaciones, presupuesto y fuente. Registra la fecha de consulta al actualizar horarios o precios. Las salidas sugeridas se calculan con la Agenda y el catálogo de Explorar. Sus URLs corresponden a una combinación y fecha de la publicación vigente.

## Scraping semanal

El flujo de publicación ejecuta `npm run scrape` cada jueves a las 07:17 de Quito (12:17 UTC), con posible retraso de GitHub Actions. También se puede ejecutar desde **Actions → Publicar QuitoVive → Run workflow**. Tras las pruebas y la compilación, guarda los cambios y despliega en el mismo flujo.

El scraper consulta el HTML público de [Visit Quito](https://visitquito.ec/es/eventos/), [Casa de la Música](https://www.casadelamusica.ec/programacion) y [Fundación Teatro Nacional Sucre](https://teatrosucre.com/). Lee las páginas individuales del Sucre y la programación de Casa de la Música para obtener descripciones, afiches, precios y enlaces de boletería. Consulta robots.txt, se identifica, limita las solicitudes y valida los datos sin ejecutar JavaScript externo.

Los botones de las fichas dirigen a una boletería reconocida o a la web oficial del organizador. La procedencia de la programación, los precios y las imágenes se conserva en **Fuentes → Datos y créditos por evento**. Las imágenes se cargan desde el sitio de su titular y vuelven a la ilustración de categoría si fallan. Los extractos descriptivos se limitan a 110 palabras por publicación.

Para Visit Quito, también se contrastan precios en artículos de Ecuador Chequea enlazados por la agenda y cuyo mes y año coincidan. Los rangos de precios permanecen como texto. Solo se calcula un total por persona cuando la tarifa es inequívoca, sumando los cargos de servicio explícitos.

Las fechas múltiples ambiguas, los registros incompletos y las actividades fuera del catálogo se omiten. Los precios ausentes permanecen pendientes. Si falla una agenda, las demás pueden actualizarse conservando los datos anteriores de la fuente que falló. Las fichas editoriales conservan su texto y sus fechas al recibir imágenes o enlaces oficiales. Las funciones con diferentes horarios se mantienen separadas y se conservan las URLs existentes. El resultado aparece en `src/content/scrape-status.json` y en **Fuentes**.

GitHub puede desactivar tareas programadas en repositorios públicos tras 60 días sin actividad. Revisa el flujo si la fecha de última consulta deja de avanzar.

## Edición y planes

1. Agrega o actualiza una ficha en `src/content/events.json`. Usa un identificador estable y registra cada fecha con sus horarios publicados.
2. Añade el enlace de la fuente y el día de verificación. Deja ausente el aforo si la fuente no publica la capacidad. Conserva el estado del evento si se cancela o aplaza.
3. Usa `priceAmount` para un precio publicado en USD por persona. Si dos fichas son funciones del mismo espectáculo, puedes indicar el mismo `productionId` en ambas. El generador también agrupa títulos y sedes equivalentes dentro del día.
4. Ejecuta las pruebas y recompila para publicar una edición nueva. Los eventos concluidos siguen disponibles en el filtro **Pasados**.

Las ilustraciones son de categoría. Las reservas y las entradas se consultan con los organizadores.

## Lugares de Quito

El catálogo de **Explorar** se edita en `src/content/places.json`. Cada ficha tiene una fuente y fecha de revisión. En `hours`, los días van de 0 (domingo) a 6 (sábado). En `exceptions`, una fecha puede sustituir el horario habitual o cerrarse con `null`. Deja sin horario las fichas pendientes de verificación. Se pueden añadir imágenes con texto alternativo, autor, licencia y enlace a la ficha de origen; si la imagen falla, se muestra el arte de categoría. Las búsquedas de Google Maps son enlaces para consultar resultados actuales, no datos importados al catálogo.

`npm run scrape:places` compara los horarios semanales de los cinco espacios de la Fundación Museos de la Ciudad y muestra propuestas en el registro del flujo semanal. Aplica los cambios revisados en el catálogo. Los comunicados de feriado y las actividades fechadas de museos se revisan al editar las fichas.

La portada y **Planes** combinan horarios de agenda con visitas cercanas y proponen itinerarios de lugares para los próximos 14 días desde cada compilación. Las fichas con horario confirmado pueden aparecer en los planes. Las entradas pendientes se muestran con «Sin límite» y el presupuesto del grupo admite un estimado de consumo y transporte.
