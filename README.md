# GitHub Wrapped

[**Escuchar mi año**](https://a-perfectstranger.github.io/GitHub-Wrapped/) · [Explorar la demo](https://a-perfectstranger.github.io/GitHub-Wrapped/?mock=1)

¿Cuántas veces subirías la Torre Eiffel si cada commit fuera un escalón? ¿Qué frases aparecen en los títulos de tus commits?

Escribe el nombre de tu perfil u organización, elige el año y pulsa la flecha. En dos minutos y veinticuatro segundos pasarás de tu primer dato a un universo donde cada repositorio tiene su propia órbita.

[![Portada de GitHub Wrapped con cintas de símbolos de código](docs/portada.jpg)](https://a-perfectstranger.github.io/GitHub-Wrapped/)

## Recorrido vertical

- Desliza hacia arriba o hacia abajo. En ordenador usa la rueda o las teclas **↓** y **↑**. La barra superior permite saltar a cualquier momento.
- En el universo, pulsa la flecha **↓** para volver a empezar con otra mezcla. También puedes recargar o consultar de nuevo el mismo perfil y año. Cambian las transiciones, los fondos, la música y los datos destacados. Por ejemplo, el calendario puede abrir con los días activos, el día de mayor actividad o el mejor mes. Las cifras de GitHub se conservan.
- Pulsa **Espacio** para pausar o reanudar. Al volver a una escena, su canción empieza de nuevo. Si elegiste silencio o pausa, se conserva.
- En los enlaces directos y con movimiento reducido, pulsa **▶** para empezar. **Esc** vuelve al formulario.
- Toca un planeta o elige el repo en la lista. Los commits determinan el tamaño, el lenguaje aporta el color y la fecha del último push influye en la distancia al centro. Puedes descargar una postal PNG de 1080 × 1350.

![Universo de la demo con el avatar central, planetas, anillos y polvo estelar](docs/universo.jpg)

## La banda sonora

Las doce pistas instrumentales originales de Sound se mezclan en cada recorrido. Cada escena dura doce segundos y su animación sigue el tempo de la pista asignada. En la misma pestaña se guarda por perfil y año un contador y el orden de las pistas en `sessionStorage`. Así, al repetir, cada pista cambia de escena. Si el navegador bloquea el almacenamiento, la rotación se conserva mientras la página esté abierta.

## De dónde salen los números

La web de GitHub Pages funciona sin iniciar sesión. Consulta la API pública de GitHub desde tu navegador. Prueba [un perfil personal](https://a-perfectstranger.github.io/GitHub-Wrapped/?user=A-PerfectStranger&year=2026) o [una organización](https://a-perfectstranger.github.io/GitHub-Wrapped/?user=github&year=2025).

- **Totales anuales.** Para personas se busca por autor y para organizaciones por repositorios de la organización. El porcentaje de integración cuenta los PRs abiertos ese año que ya se integraron. La media diaria empieza en enero o al crear la cuenta y termina hoy o al cerrar el año.
- **Historial del año.** El resumen se abre con los primeros resultados y sigue recibiendo commits públicos de GitHub en páginas de 100. Si una búsqueda supera los 1.000 resultados accesibles, se divide en intervalos de fechas sin solapamientos. Para días muy activos se usan intervalos de horas, minutos o segundos. Se identifica cada commit por repositorio y SHA. El calendario, las rachas, las horas, las frases y los repositorios se actualizan durante la carga y al terminar. Las fechas se interpretan en UTC.
- **Progreso.** La app muestra cuántos commits ha recuperado. «Año completo» indica que las consultas terminaron y la cantidad de commits únicos válidos coincide con el total público de GitHub. Si faltan resultados, se indica «Parcial». La búsqueda de GitHub solo cubre la actividad pública indexada.
- **Organizaciones grandes.** Con decenas de miles de commits, la carga puede llevar muchos minutos. Mantén la pestaña abierta. Al agotarse la cuota de búsqueda, la app espera y continúa automáticamente. Puedes navegar y repetir el recorrido durante la carga. Al salir se cancelan las solicitudes pendientes.
- **Recuentos incompletos.** Si GitHub marca una búsqueda anual como incompleta, la web vuelve a contar los commits por trimestres y las demás métricas por semestres. Si un periodo sigue incompleto y queda cuota, lo divide en meses. El recuento inicial tiene siete segundos para los reintentos. El historial puede seguir completándose en segundo plano. Solo se sustituye la cifra anual al verificar todos los tramos.
- **Repositorios.** El selector incluye todos los repos encontrados. La galaxia dibuja hasta 60 a la vez y cambia de grupo al elegir otro repo. Para limitar las peticiones, los datos de lenguaje, estrellas y forks se consultan para los ocho más activos. Los porcentajes de lenguajes se calculan por commits con lenguaje identificado. La demo utiliza datos ficticios y pondera por bytes.
- **Frase.** Solo se citan títulos o fragmentos delimitados por puntuación de dos a seis palabras, hasta 48 caracteres. Se omiten los mensajes de integración automáticos más comunes, enlaces, correos y hashes. Cada frase cuenta una sola vez por título. Se eligen hasta ocho por frecuencia y, en caso de empate, por longitud. El recorrido alterna entre ellas y muestra el recuento de la frase elegida. Si solo hay una, puede repetirse. Si no hay ninguna, se indica. Los comentarios se eligen localmente según el tema, la frecuencia y el recorrido. La demo utiliza ejemplos ficticios.
- **Límites.** GitHub puede limitar las consultas por dirección IP. Los resultados completos se reutilizan diez minutos en la pestaña. Si se alcanza el límite, espera unos minutos o abre la demo. Cuando la imagen no está disponible, aparece la inicial del perfil.

El backend opcional de GitHub App usa el calendario anual de contribuciones de GraphQL y pagina los mensajes de cada repositorio público devuelto por GitHub. Si alcanza el límite de repositorios de GraphQL, se agota el tiempo o los recuentos no coinciden, señala que el resultado es parcial y no lo guarda en caché.

## Las comparaciones

Las equivalencias son imaginarias y parten de cantidades reales. Las fórmulas están en [story.js](viz/story.js), [remix.js](viz/remix.js) y [app.js](app.js).

| Referencia | Cálculo |
| --- | --- |
| [Torre Eiffel](https://www.toureiffel.paris/en/the-monument/key-figures) | Un escalón por commit. Se cuentan subidas completas de 1665 escalones. |
| [Estación Espacial Internacional · NASA](https://www.nasa.gov/international-space-station/space-station-facts-and-figures/) | Unas 16 vueltas a la Tierra por día de racha. |
| [Piano · Yamaha](https://www.yamaha.com/en/musical_instrument_guide/piano/trivia/trivia007.html) | Una tecla por commit de lunes a viernes o de fin de semana, con 88 teclas por piano estándar. |
| [Pulpos · Natural History Museum](https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-ways-how.html) | Un corazón por título que contiene la frase elegida. Cada pulpo tiene tres. |
| [Sistema solar · NASA](https://science.nasa.gov/solar-system/planets/) | Un planeta por repo visible, frente a los ocho del sistema solar. |

## Ejecutar y publicar

Con Node.js 22.9 o superior, ejecuta `npm run dev` y abre [localhost:3000](http://localhost:3000). El cliente usa JavaScript, CSS y Canvas sin dependencias externas.

1. Ejecuta `npm test` para validar datos, comparaciones, privacidad y música.
2. Ejecuta `npm run pages` y publica el contenido de `_site/` en la raíz de `gh-pages`. La configuración de Pages debe apuntar a esa rama.
3. Con la publicación disponible, integra la misma revisión en `main`. GitHub Actions compara los archivos servidos con los del repositorio. Para repetir esa prueba desde una red con acceso al sitio, usa `CHECK_PAGES=1 node --test test/pages.test.js`.

[Autor · @A-PerfectStranger](https://github.com/A-PerfectStranger) · [Licencia de Space Grotesk](assets/OFL.txt)
