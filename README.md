# GitHub Wrapped

[Crear mi Wrapped](https://a-perfectstranger.github.io/GitHub-Wrapped/) · [Probar la demo](https://a-perfectstranger.github.io/GitHub-Wrapped/?mock=1) · [Ver los criterios de aceptación](ACEPTACION.md)

Escribe tu usuario de GitHub, elige el año y pulsa la flecha. Tu nombre abre una secuencia de ocho canciones que termina con tus repositorios en órbita alrededor de tu foto.

## La historia

| Pista | Lo que cuenta |
| --- | --- |
| 01 · Ignición | Cuántos commits hiciste y a qué ritmo. |
| 02 · Enlace | Cuántos pull requests abriste, qué porcentaje se integró y cuántos issues y repos creaste. |
| 03 · Racha | Tus días activos, tu mejor mes y tu racha más larga. Toca un día para ver la cifra. |
| 04 · Desvelo | A qué hora sueles hacer commits y cuánta actividad cae en fin de semana, en UTC. |
| 05 · Prisma | Qué lenguajes destacan en tus repos más activos. |
| 06 · Glifo | Las palabras que más repites en los títulos de tus commits. |
| 07 · Pulso | Tu personalidad en GitHub y el proyecto con más commits. |
| 08 · Órbita | Tu sistema solar. Toca un planeta o elige un repo en la lista para ver commits, lenguaje, estrellas y forks. |

Cada escena dura 12 segundos y tiene su propia pista instrumental original creada con Sound. Los efectos cambian solos. La última escena se queda abierta para explorar los planetas y descargar tu tarjeta PNG de 1080 × 1350.

## Controles

- Usa **← y →**, los botones o un gesto horizontal. También puedes saltar a una escena desde la barra de progreso.
- Con **Espacio** pausas y reanudas la historia. Al volver a una escena, su pista empieza desde el principio. El botón de sonido conserva tu preferencia al cambiar de canción.
- **Esc** vuelve a la portada. Los enlaces directos y las sesiones con movimiento reducido empiezan en pausa. Pulsa reproducir para iniciar la música.

## Qué datos usa

La [versión de GitHub Pages](https://a-perfectstranger.github.io/GitHub-Wrapped/) consulta la API pública de GitHub desde el navegador. Puedes [abrir un perfil de ejemplo](https://a-perfectstranger.github.io/GitHub-Wrapped/?user=A-PerfectStranger&year=2026) sin iniciar sesión.

Los totales anuales son resultados de búsquedas públicas. El porcentaje de integración cuenta los PRs abiertos ese año que ya se han integrado al hacer la consulta. La media diaria usa el periodo desde el inicio del año o la creación de la cuenta, lo que ocurra después, hasta hoy o el cierre del año.

El calendario, los horarios, las palabras y los planetas se calculan sobre **hasta 100 commits públicos**. La historia indica el tamaño de la muestra. Un día vacío puede tener actividad fuera de ella. Las cifras pueden diferir del calendario de contribuciones de GitHub.

Se muestran hasta 60 repos. El tamaño del planeta refleja sus commits y su órbita depende de la fecha del último push. Los ocho repos más activos aportan los metadatos de lenguaje, estrellas y forks. Los porcentajes de lenguajes se ponderan por los commits con lenguaje identificado. La demo usa datos ficticios y pondera los lenguajes por bytes.

Si GitHub limita las consultas, espera unos minutos o abre la demo. Cuando la foto no carga, el centro del sistema muestra tu inicial.

## Desarrollo local

Con Node.js 22.9 o superior, ejecuta `npm run dev` y abre [localhost:3000](http://localhost:3000). El cliente usa módulos de JavaScript, CSS y Canvas. Los audios y la fuente se sirven desde el proyecto.

- `npm test` ejecuta las pruebas de datos, privacidad y archivos públicos.
- `npm run pages` prepara la versión estática en `_site/`. Publica únicamente el contenido de esa carpeta en la raíz de `gh-pages`. En **Settings → Pages**, selecciona esa rama y la carpeta `/ (root)`.

[Soporte](mailto:eduardoarcost6to@gmail.com) · [Licencia de Space Grotesk](assets/OFL.txt)
