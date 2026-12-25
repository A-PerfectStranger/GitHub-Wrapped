# Criterios de aceptación de GitHub Wrapped

Evaluación del 25 de diciembre de 2026. Se usó Chromium con una copia de la publicación bajo la ruta `/GitHub-Wrapped/`. Las comprobaciones de datos incluyen una cuenta pública, una cuenta inexistente y una demo reproducible.

| Criterio | Resultado | Evidencia |
| --- | --- | --- |
| Ingresar un perfil válido y pasar de la animación a la primera escena en menos de 8 segundos | Cumple | A-PerfectStranger, año 2026. La portada dio paso al resumen en 3,02 s y 2,31 s en dos ejecuciones. |
| La portada ocupa la pantalla y los efectos cambian solos | Cumple | Se observaron cinta de símbolos, ondas multicolor y mosaico violeta. La portada carece de selector de efectos. |
| Usar un único eje de navegación | Cumple | Flechas izquierda y derecha, botones y gestos laterales. La rueda vertical, la flecha abajo y el gesto vertical dejaron intacta la diapositiva. |
| Recorrer ocho escenas de 12 segundos | Cumple | La secuencia automática terminó en 96,05 s y dejó visible el sistema solar. |
| Reproducir una pista diferente en cada escena y reiniciarla al regresar | Cumple | Se observaron los ocho MP3 en orden. Al volver desde Enlace, Ignición marcaba 0,29 s. Al retroceder desde el final, Pulso marcaba 0,49 s. Un solo reproductor evita solapamientos. |
| Pausar y silenciar sin perder preferencias al navegar | Cumple | El tiempo de reproducción se mantuvo inmóvil en pausa y el silencio se mantuvo tras cambiar de escena. |
| Mostrar métricas anuales y etiquetar los cálculos de la muestra | Cumple | La cuenta real devolvió 126 commits anuales. El calendario mostró los 29 días activos de una muestra de 100. La consulta de PRs indicó 62 integrados de 67 abiertos. Los valores pueden cambiar. |
| Explorar el calendario, ver su cambio de color y consultar una fecha | Cumple | Se comprobó el detalle del 6 de marzo en la demo de 2025 y la transición de violeta a rosa. |
| Mantener la foto central, órbitas animadas y repos seleccionables | Parcial | En la demo se verificaron la imagen, el movimiento entre fotogramas y la selección de un planeta con 202 commits. La red del entorno bloqueó el dominio de avatares reales. Se comprobó la inicial de respaldo. |
| La demo funciona sin consultas externas y respeta el movimiento reducido | Cumple | El enlace con `?mock=1` inició en pausa. Con movimiento reducido, dos capturas consecutivas de las órbitas fueron idénticas. |
| Manejar errores y permitir otra búsqueda | Cumple | El perfil inexistente devolvió 404 y se mostró «Usuario no encontrado». Las pruebas unitarias incluyen límites de consultas, años inválidos y ausencia de actividad. |
| Leer la historia desde 360 px y descargar un PNG | Cumple | Se probaron 360 × 640, 390 × 844, 768 × 1024, 812 × 375, 1024 × 768 y 1280 × 720 con nombres largos y siete cifras. Se descargó y revisó el PNG de 1080 × 1350. |
| Publicar solo archivos públicos y documentar la ejecución | Cumple | Los 22 archivos de la publicación coinciden con la lista de recursos más `.nojekyll`. El README cubre el recorrido, datos, ejecución local y Pages. |

## Repetir las comprobaciones

1. Ejecuta `npm test`. Pasaron 19 pruebas. Para verificar el contenido de la publicación ejecuta `npm run pages`.
2. Abre [la portada](https://a-perfectstranger.github.io/GitHub-Wrapped/), espera 15 segundos y pulsa **Ver demo**. Entra y sal de dos escenas, silencia, cambia de pista y vuelve a activar el sonido.
3. En el calendario consulta un día, espera la transición de color y avanza hasta el sistema solar. Selecciona un planeta y descarga la tarjeta.
4. Prueba una cuenta pública y compara el número de commits de la primera diapositiva con el tamaño de la muestra que indica el calendario.

## Publicación

[Despliegue de GitHub Pages](https://github.com/A-PerfectStranger/GitHub-Wrapped/actions/runs/51837572725) · [Versión estática c766230](https://github.com/A-PerfectStranger/GitHub-Wrapped/tree/c76623018dde4d348f036a80571e60a793001253)

GitHub confirmó la compilación y el despliegue de esta revisión. La red del entorno impidió abrir el dominio público de Pages. La comprobación visual se realizó con los mismos archivos estáticos servidos localmente.
