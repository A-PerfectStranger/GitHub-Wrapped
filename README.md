# GitHub Wrapped

[Crear mi Wrapped](https://a-perfectstranger.github.io/GitHub-Wrapped/) · [Ver la demo](https://a-perfectstranger.github.io/GitHub-Wrapped/?mock=1) · [Criterios y resultados](ACEPTACION.md)

Elige el efecto de tu planeta, escribe tu usuario y selecciona un año. La historia dura 48 segundos. Puedes pausarla, avanzar con las flechas, deslizar en el móvil o descargar una tarjeta PNG de 1080 × 1350.

1. **Resumen.** Commits, pull requests, issues, repos nuevos, lenguajes y personalidad.
2. **Actividad.** Días activos, racha, hora punta UTC, recuento mensual e hitos.
3. **Palabras.** Términos frecuentes en la primera línea de los mensajes de commit.
4. **Sistema solar.** El avatar es el sol. Elige un planeta o un repositorio en la lista para ver su actividad, lenguaje, estrellas y forks.

La banda sonora original empieza al pulsar el botón de sonido o iniciar el recorrido. Los enlaces directos se abren en pausa. Con movimiento reducido el avance es manual.

## Probar con datos reales

En [GitHub Pages](https://a-perfectstranger.github.io/GitHub-Wrapped/?user=A-PerfectStranger&year=2026) basta con un perfil personal público. Para trabajar en local usa Node.js 22.9+ y ejecuta `npm run dev`. Abre [localhost:3000](http://localhost:3000). La demo con `?mock=1` funciona incluso sin conexión a GitHub. El frontend usa módulos ES, Canvas y archivos locales, sin instalación de dependencias.

| Fuente | Totales del año | Detalles |
| --- | --- | --- |
| Pages y desarrollo sin App | Búsqueda REST pública de commits, PR, issues y repos creados | Hasta 100 resultados de commits para calendario, rachas, palabras, planetas y hora. Porcentajes por commits con lenguaje principal conocido en los 8 repos principales |
| Servidor con GitHub App | Calendario de contribuciones GraphQL, incluyendo revisiones | Hasta 60 planetas. Lenguajes por bytes en los 8 repos principales. Hasta 100 commits por repo para palabras y horarios |

La búsqueda de commits y el calendario de contribuciones usan criterios de GitHub distintos. En Pages, los días activos y las rachas describen la muestra. Los totales provienen de `total_count` y pueden variar si GitHub devuelve una búsqueda parcial. En ambos modos, el lenguaje, las estrellas, los forks y el último push reflejan el estado actual del repo. GitHub limita las búsquedas anónimas por IP. Si alcanzas el límite, espera unos minutos.

## Configurar una GitHub App privada

La cuenta propietaria debe autorizar el registro y la instalación en GitHub. Ejecuta el asistente en el equipo donde abrirás el navegador. Si ya tienes una App o un archivo `.env`, usa la opción manual de abajo.

1. Ejecuta `npm run app:setup` y abre [127.0.0.1:3456](http://127.0.0.1:3456).
2. Pulsa **Registrar en GitHub**. Confirma la creación de la App privada en tu cuenta. Deja la terminal abierta hasta que GitHub vuelva a la página local. El asistente guarda el App ID y la clave PEM en un nuevo archivo `.env` con permisos de propietario.
3. Sigue el enlace de instalación. Selecciona **Only select repositories** y elige únicamente este repo público. Así la instalación no tendrá acceso a tus repos privados.
4. Ejecuta `npm run app:connect` para guardar el ID de la única instalación. Después ejecuta `npm run dev`.
5. Abre [la consulta del servidor](http://localhost:3000/api/wrapped?user=A-PerfectStranger&year=2026). Comprueba que responde con JSON y estado 200. En [el resumen](http://localhost:3000/?user=A-PerfectStranger&year=2026) aparecerán las revisiones.

### Configuración manual

En [Developer settings → GitHub Apps](https://github.com/settings/apps) crea una App privada, con la URL de Pages como homepage. Desactiva webhooks y deja vacía la URL de callback de OAuth. Concede **Contents** y **Metadata** de solo lectura. Instálala en un repo público y genera una clave privada. Guarda el archivo PEM fuera del proyecto.

Copia `.env.example` como `.env` y completa estos valores únicamente en tu equipo o servidor.

| Variable | Dónde se obtiene |
| --- | --- |
| `GITHUB_APP_ID` | App ID numérico de General, distinto del Client ID |
| `GITHUB_APP_PRIVATE_KEY` | PEM completo con saltos de línea escapados como `\n` en una sola línea |
| `GITHUB_APP_INSTALLATION_ID` | Número al final de la URL al pulsar Configure en [Installed GitHub Apps](https://github.com/settings/installations) |

Reinicia el servidor tras cambiar estas variables. No compartas la PEM por chat ni la guardes en el código, el navegador, el repositorio o los archivos de Pages.

## Servidor y publicación

GitHub Pages solo aloja archivos estáticos. Para usar GraphQL en producción, despliega el proyecto con la función Node `api/wrapped.js` en Vercel. Configura allí las tres variables anteriores. Para conectar Pages, pon solo el origen HTTPS de esa API en `apiOrigin` de `app.js` y vuelve a publicar. La función admite el origen de Pages del propietario y conserva el token de instalación en el servidor.

`GET /api/wrapped?user=LOGIN&year=AAAA` usa el año UTC actual si omites el año. Devuelve 400 para datos inválidos, 404 si no existe la cuenta, 429 para límites y 503 si faltan las credenciales. Los éxitos usan caché compartida de una hora.

Para actualizar la rama estática desde un clon con la rama remota `gh-pages`, ejecuta lo siguiente. Usa un directorio de trabajo nuevo para la publicación.

```sh
npm test
npm run pages
git fetch origin gh-pages
git worktree add --detach ../wrapped-pages FETCH_HEAD
cp -R _site/. ../wrapped-pages/
git -C ../wrapped-pages add index.html app.js style.css assets viz .nojekyll
git -C ../wrapped-pages diff --cached --stat
git -C ../wrapped-pages commit -m "Actualizar GitHub Wrapped"
git -C ../wrapped-pages push origin HEAD:gh-pages
```

`npm run pages` copia la lista de recursos públicos en `_site/`. Revisa el diff antes de publicar. Los cambios en el servidor requieren su propio despliegue.

## Créditos y soporte

Música original «Órbita» creada con Sound. Space Grotesk se distribuye bajo [SIL OFL](assets/OFL.txt). Marca de GitHub vía Simple Icons. Proyecto independiente sin afiliación oficial con GitHub ni Spotify.

[Repositorio](https://github.com/A-PerfectStranger/GitHub-Wrapped) · [eduardoarcost6to@gmail.com](mailto:eduardoarcost6to@gmail.com)
