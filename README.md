# GitHub Wrapped

[**Escuchar mi año**](https://a-perfectstranger.github.io/GitHub-Wrapped/) · [Explorar la demo](https://a-perfectstranger.github.io/GitHub-Wrapped/?mock=1) · [Pruebas y resultados](ACEPTACION.md)

¿Cuántas veces subirías la Torre Eiffel si cada commit fuera un escalón? ¿Qué frase se convirtió en el estribillo de tus commits?

Escribe el nombre de tu perfil u organización, elige el año y pulsa la flecha. En dos minutos y veinticuatro segundos pasarás de tu primer dato a un universo donde cada repositorio tiene su propia órbita.

[![Portada de GitHub Wrapped con cintas de símbolos de código](docs/portada.jpg)](https://a-perfectstranger.github.io/GitHub-Wrapped/)

## Recorrido vertical

- Desliza hacia arriba o hacia abajo. En ordenador usa la rueda o las teclas **↓** y **↑**. La barra superior permite saltar a cualquier momento.
- Pulsa **Espacio** para pausar o reanudar. Al volver a una escena, su canción empieza de nuevo. Si elegiste silencio o pausa, se conserva.
- En los enlaces directos y con movimiento reducido, pulsa **▶** para empezar. **Esc** vuelve al formulario.
- Toca un planeta o elige el repo en la lista. Los commits determinan el tamaño, el lenguaje aporta el color y la fecha del último push influye en la distancia al centro. Puedes descargar una postal PNG de 1080 × 1350.

![Universo de la demo con el avatar central, planetas, anillos y polvo estelar](docs/universo.jpg)

## La banda sonora

Doce pistas instrumentales originales creadas con Sound acompañan las doce escenas. Cada una suena durante doce segundos en el recorrido automático.

| Pistas | Lo que cuentan |
| --- | --- |
| Ignición · Vértigo | Tus commits, tu ritmo diario y el equivalente en escalones. |
| Enlace · Racha | PRs integrados, issues, repos nuevos y el calendario interactivo. |
| Gravedad · Desvelo | Tu mejor racha en vueltas a la Tierra y la hora con más commits en UTC. |
| Domingo · Prisma | Tu fin de semana convertido en teclas de piano y tus lenguajes principales. |
| Glifo · Pulso | Tu frase más repetida, tu personalidad y el proyecto más activo. |
| Eclipse · Órbita | Cuántos planetas tendría tu sistema y cómo se mueve cada uno. |

## De dónde salen los números

La web de GitHub Pages funciona sin iniciar sesión. Consulta la API pública de GitHub desde tu navegador. Prueba [un perfil personal](https://a-perfectstranger.github.io/GitHub-Wrapped/?user=A-PerfectStranger&year=2026) o [una organización](https://a-perfectstranger.github.io/GitHub-Wrapped/?user=github&year=2025).

- **Totales anuales.** Para personas se busca por autor y para organizaciones por repositorios de la organización. El porcentaje de integración cuenta los PRs abiertos ese año que ya se integraron. La media diaria empieza en enero o al crear la cuenta y termina hoy o al cerrar el año.
- **Muestra.** Los horarios, las rachas, el calendario, las frases y las órbitas usan hasta 100 commits públicos. Un día vacío puede tener actividad fuera de la muestra. Se muestran hasta 60 repos y se consultan los metadatos de los ocho principales. Los porcentajes de lenguajes se calculan por commits con lenguaje identificado. La demo usa datos ficticios y pondera por bytes.
- **Frase.** Se buscan de dos a seis palabras seguidas en la primera línea, hasta 48 caracteres. Se omiten los mensajes de integración automáticos más comunes, enlaces, correos y hashes. Cada frase cuenta una sola vez por título y gana la más larga si hay empate. Si ninguna se repite, se indica.
- **Límites.** GitHub puede limitar las consultas por dirección IP. Los resultados completos se reutilizan diez minutos en la pestaña. Si se alcanza el límite, espera unos minutos o abre la demo. Cuando la imagen no está disponible, aparece la inicial del perfil.

## Las comparaciones

Las equivalencias son imaginarias y parten de cantidades reales. Las fórmulas están en [story.js](viz/story.js) y [app.js](app.js).

| Referencia | Cálculo |
| --- | --- |
| [Torre Eiffel](https://www.toureiffel.paris/en/the-monument/key-figures) | Un escalón por commit. Se cuentan subidas completas de 1665 escalones. |
| [Estación Espacial Internacional · NASA](https://www.nasa.gov/international-space-station/space-station-facts-and-figures/) | Unas 16 vueltas a la Tierra por día de racha. |
| [Piano · Yamaha](https://www.yamaha.com/en/musical_instrument_guide/piano/trivia/trivia007.html) | Una tecla por commit de sábado o domingo, con 88 teclas por piano estándar. |
| [Pulpos · Natural History Museum](https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-ways-how.html) | Un corazón por título que contiene la frase más común. Cada pulpo tiene tres. |
| [Sistema solar · NASA](https://science.nasa.gov/solar-system/planets/) | Un planeta por repo visible, frente a los ocho del sistema solar. |

## Ejecutar y publicar

Con Node.js 22.9 o superior, ejecuta `npm run dev` y abre [localhost:3000](http://localhost:3000). El cliente usa JavaScript, CSS y Canvas sin dependencias externas.

1. Ejecuta `npm test` para validar datos, comparaciones, privacidad y música.
2. Ejecuta `npm run pages` y publica el contenido de `_site/` en la raíz de `gh-pages`. La configuración de Pages debe apuntar a esa rama.
3. Con la publicación disponible, integra la misma revisión en `main`. GitHub Actions compara los archivos servidos con los del repositorio. Para repetir esa prueba desde una red con acceso al sitio, usa `CHECK_PAGES=1 node --test test/pages.test.js`.

[Autor · @A-PerfectStranger](https://github.com/A-PerfectStranger) · [Licencia de Space Grotesk](assets/OFL.txt)
