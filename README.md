# GitHub Wrapped

[**Ver mi año en GitHub**](https://a-perfectstranger.github.io/GitHub-Wrapped/) · [Probar la demo](https://a-perfectstranger.github.io/GitHub-Wrapped/?mock=1&year=2025) · [Licencia MIT](LICENSE)

¿Qué día hiciste más commits? ¿Qué frase se te coló una y otra vez en los commits? GitHub Wrapped convierte un año de actividad pública en 13 diapositivas con música, un calendario y una galaxia donde cada repositorio es una estrella.

[![Resumen de la demo con seis tarjetas de estadísticas](docs/resumen.jpg)](https://a-perfectstranger.github.io/GitHub-Wrapped/?mock=1&year=2025)

## Crea tu resumen

Escribe el nombre de un perfil o una organización, elige el año y pulsa la flecha. No necesitas iniciar sesión. También puedes compartir un enlace como [este resumen de 2026](https://a-perfectstranger.github.io/GitHub-Wrapped/?user=A-PerfectStranger&year=2026). La demo usa datos ficticios y funciona sin conexión a GitHub una vez cargados los recursos.

| Para… | Usa… |
| --- | --- |
| Avanzar o retroceder | Rueda del ratón, trackpad, gesto vertical, ↑ y ↓ o los botones de navegación |
| Ir a una diapositiva | La barra superior, que también admite el teclado |
| Pausar o reanudar | Espacio o el botón central |
| Volver al buscador | Esc o **Salir** |
| Guardar una postal en PNG | **Descargar tarjeta** |
| Empezar otra edición | Salir y volver a consultar el perfil |

Cada recorrido combina uno de seis temas con siete tipos de transición. La banda sonora mezcla doce pistas originales de Sound y se detiene al llegar a las tarjetas finales. Al repetir un perfil y año en la misma pestaña cambian el tema, las transiciones de cada escena, la distribución de las estrellas y el orden de la música. Cada una de las cuatro escenas de comparación tiene cuatro referencias ilustradas. La mezcla se conserva al retroceder o avanzar. Las cifras proceden del mismo historial.

Los enlaces directos se abren en pausa. Si tu dispositivo pide reducir el movimiento, la presentación comienza en pausa y las estrellas quedan estáticas. Puedes recorrer las diapositivas a tu ritmo.

## Explora tus repositorios

![Galaxia de la demo con un repositorio seleccionado y sus líneas añadidas y eliminadas](docs/universo.jpg)

En escritorio usa la rueda para acercarte, arrastra para desplazarte y pulsa el porcentaje para volver al centro. Usa las flechas para cambiar de escena.

Pasa el ratón por una estrella para ver el nombre del repositorio y sus commits. Para ver los detalles, pulsa la estrella o selecciónala con Tab y confirma con Intro. La presentación se detiene mientras exploras. La cámara se acerca a la estrella y muestra sus estadísticas. Usa **Abrir en GitHub** para visitar el repositorio real. Cierra la tarjeta con la × o Esc para volver a la galaxia.

- **Estrellas.** Los repositorios con más commits brillan más. El color indica el lenguaje principal cuando se conoce. Los proyectos con envíos recientes tienen preferencia en la zona central. Si no caben todos, usa las flechas que aparecen encima de la galaxia para cambiar de grupo.
- **Actividad semanal.** Las marcas que rodean el avatar muestran la actividad en bloques de siete días desde el 1 de enero. La marca más larga señala el bloque con más actividad.
- **Líneas.** El total suma las líneas añadidas y eliminadas de los commits identificados en ese repositorio durante el año. Una sustitución puede contar como una eliminación y una adición. Esta cifra mide cambios y puede incluir la misma línea varias veces.
- **Cuota.** GitHub requiere una consulta de detalle por commit. Solo se hacen al seleccionar una estrella, con dos solicitudes simultáneas como máximo, y se reutilizan los resultados durante la visita. Si faltan datos o queda poca cuota, se indica cuántos commits se comprobaron. Cambiar de selección o salir de la escena cancela las consultas pendientes.

## Cómo se calculan las estadísticas

GitHub Pages consulta la [API pública de GitHub](https://docs.github.com/es/rest/search/search) desde el navegador. Los perfiles se consultan por autor y las organizaciones por sus repositorios. Solo se incluye actividad pública indexada. Todas las fechas y horas se interpretan en UTC.

- **Actividad anual.** El historial se carga por páginas y se divide en intervalos de fechas cuando una búsqueda supera los 1000 resultados accesibles. Cada combinación de repositorio y SHA cuenta una vez. El calendario, las rachas, los horarios y las frases se actualizan durante la carga.
- **Cobertura.** El porcentaje desaparece al terminar. Si GitHub indica que un recuento está incompleto, la aplicación intenta verificarlo con intervalos más pequeños. Si faltan resultados, aparece un aviso. En organizaciones grandes puede ser necesario esperar varios turnos de cuota. Mantén la pestaña abierta para que la carga se reanude automáticamente.
- **Colaboración.** La tasa de integración mide qué proporción de las pull requests abiertas ese año ya se integró. Las revisiones solo se muestran cuando la fuente las facilita.
- **Lenguajes.** En Pages se pondera el lenguaje principal por los commits con lenguaje conocido en los ocho repositorios más activos. También se consultan sus estrellas y forks. La demo y la GitHub App ponderan los lenguajes por bytes.
- **Frases.** Se extraen fragmentos de dos a seis palabras de los títulos de commits. Se omiten enlaces, correos, hashes y mensajes automáticos frecuentes. Cada cita cuenta una vez por título. Si hay varias candidatas, se alternan hasta 16 citas. Si hay una sola, se conserva la cita y cambia el comentario. Los comentarios humorísticos se generan localmente.
- **Privacidad.** Los resultados completos se reutilizan hasta diez minutos en memoria. Para variar la mezcla se guarda en `sessionStorage` un contador, el orden musical y las variantes visuales por perfil y año, junto con las últimas variantes visuales de la pestaña. Al salir, se cancela la carga.

La diapositiva final reúne los totales, la colaboración, los repositorios, el mejor mes, la hora punta, los lenguajes, la personalidad y la cita destacada. Las comparaciones del recorrido usan referencias como los [1665 escalones de la Torre Eiffel](https://www.toureiffel.paris/en/the-monument/key-figures), las [órbitas de la Estación Espacial Internacional](https://www.nasa.gov/international-space-station/space-station-facts-and-figures/) y las [88 teclas del piano](https://www.yamaha.com/en/musical_instrument_guide/piano/trivia/trivia007.html).

## Desarrollo y publicación

El cliente usa HTML, CSS, módulos JavaScript y Canvas. Para ejecutar el servidor local necesitas Node.js 22.9 o posterior.

```sh
npm run dev
```

Abre [localhost:3000](http://localhost:3000) o la [demo local](http://localhost:3000/?mock=1).

1. Ejecuta `npm test` para probar los cálculos, la paginación, la caché, la privacidad y el manejo de errores.
2. Ejecuta `npm run pages` y publica el contenido de `_site/` en la raíz de la rama `gh-pages`. Configura GitHub Pages para servir esa rama.
3. Una vez disponible el sitio, comprueba los archivos con `CHECK_PAGES=1 node --test test/pages.test.js`. Al publicar en `main`, GitHub Actions también compara el contenido desplegado con el repositorio.

La descripción, el enlace y las etiquetas están en [package.json](package.json). El propietario puede sincronizarlos con la sección **About** del repositorio original mediante `npm run repo:about` con GitHub CLI y permisos de administración.

### GitHub App opcional

Para consultar contribuciones de perfiles desde un servidor, crea una GitHub App sin webhooks ni URL de retorno. Concede acceso de lectura a **Contents** y **Metadata** e instálala solo en la cuenta propietaria. Genera una clave privada y configura los tres valores de [.env.example](.env.example) en el servidor. En desarrollo puedes usar un archivo local `.env`. Nunca publiques la clave ni la incluyas en el cliente.

La función [api/wrapped.js](api/wrapped.js) sirve `GET /api/wrapped?user=LOGIN&year=YYYY`. Usa el calendario de contribuciones de GraphQL y pagina los commits públicos por repositorio. Si alcanza el límite de repositorios, se agota el tiempo o los totales difieren, marca el resultado como parcial y evita almacenarlo en caché. GitHub Pages funciona por sí solo con la API pública.

## Licencia

Código bajo [MIT](LICENSE) © 2026 [A-PerfectStranger](https://github.com/A-PerfectStranger). Space Grotesk se distribuye bajo [SIL Open Font License](assets/OFL.txt). La licencia del código excluye la música y las marcas de terceros. GitHub Wrapped es un proyecto independiente.
