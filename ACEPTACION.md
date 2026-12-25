# Criterios de aceptación de GitHub Wrapped

Antes de publicar, ejecutar `npm test` y probar en Chromium tanto desde la raíz de desarrollo como desde la ruta estática `/GitHub-Wrapped/`.

| ID | Condición para aprobar | Comprobación |
| --- | --- | --- |
| 1 | La portada ofrece cinco efectos animados seleccionables y cambia el año | Recorrer los cinco, verificar que se distinguen y que cambia el lienzo |
| 2 | La demo se reconoce como ficticia y reproduce cuatro capítulos con transiciones, pausa y navegación manual | Probar ratón, teclado, desplazamiento y acceso directo con `?mock=1` |
| 3 | Música original en bucle, solo tras interacción, con control para silenciarla | Comprobar reproducción, silencio y duración de la pista |
| 4 | El resumen amplía las métricas con actividad por mes, días activos, hora punta, lenguajes y frecuencia de palabras | Contrastar con el calendario y la muestra. Señalar datos incompletos |
| 5 | El avatar ocupa el centro y los repos giran según actividad, lenguaje y último push | Seleccionar planetas, leer sus estadísticas y verificar el caso sin avatar |
| 6 | La interfaz se puede usar desde 360 px, con teclado y movimiento reducido | Comprobar desbordamientos, errores de JS y desactivación de animaciones largas |
| 7 | Un perfil real carga en menos de 8 s en una prueba, sin publicar secretos | Probar la ruta pública y un usuario ausente, inspeccionar la rama de publicación |
| 8 | La GitHub App funciona con una instalación real y protege la clave privada | Ejecutar la consulta del servidor con credenciales de la App y probar filtrado, errores y caché |
| 9 | El sitio está en GitHub Pages | Verificar la rama, despliegue y respuesta pública del HTML y los recursos |

## Evaluación del 25 de diciembre de 2026

Se aprobaron **7 de 9 criterios**. El octavo requiere una instalación real y el noveno tiene verificación parcial. Se ejecutaron 15 pruebas de Node con 15 resultados satisfactorios. Las comprobaciones de interfaz se realizaron en Chromium sin interfaz gráfica.

| ID | Resultado | Evidencia |
| --- | --- | --- |
| 1 | Aprobado | Ondas, plasma, estelas, relieve y eclipse seleccionables. Se eligió 2025 y se comprobó el año en la demo |
| 2 | Aprobado | Capítulos a los 0, 12, 24 y 36,4 segundos. Fin a los 48,3 s. Se verificaron pausa, reinicio, flechas, botones, rueda y descarga de PNG |
| 3 | Aprobado | Pista de 48 s. El tiempo del audio avanzó, se detuvo al silenciar y volvió a avanzar al reactivar. Se revisó el MP3 completo |
| 4 | Aprobado | El perfil real devolvió 126 commits en la búsqueda y una muestra de 100. La consulta GraphQL independiente dio 120 contribuciones de commits. Se comprobó por separado el recuento de muestra en pruebas unitarias |
| 5 | Aprobado | La demo mostró una imagen en el centro y ocho repos. El lienzo cambió durante la órbita. Al seleccionar el cuarto repo se leyeron 202 commits, 85 estrellas y 12 forks. La red bloqueó el avatar externo y se mostró la inicial en el perfil real |
| 6 | Aprobado | Portada de 1366 × 768 y 360 × 800 sin desbordamiento horizontal. Se recorrieron los cuatro capítulos, con desplazamiento interno en la línea de tiempo móvil. Movimiento reducido con reproducción inicialmente detenida. Sin excepciones de JavaScript |
| 7 | Aprobado | A-PerfectStranger, año 2026, en 2,60 s desde desarrollo y 1,84 s desde la copia estática. Un usuario inexistente produjo «Usuario no encontrado». No hay variables de servidor ni claves en la rama publicada |
| 8 | Pendiente | El registro, guardado local con permisos 0600, detección de instalación, firma y filtrado se probaron con respuestas simuladas. No había una instalación propia ni PEM. La consulta real de GraphQL se hizo por separado con el acceso de GitHub CLI |
| 9 | Parcial | [El despliegue de Pages finalizó correctamente](https://github.com/A-PerfectStranger/GitHub-Wrapped/actions/runs/51834186700). GitHub indicó `built` para `cde54a7`. La política de red bloqueó la comprobación HTTPS directa del sitio. Se probó la misma versión en la ruta local `/GitHub-Wrapped/` |
