# Evaluación de GitHub Wrapped

25 de diciembre de 2026 · [Abrir la aplicación](https://a-perfectstranger.github.io/GitHub-Wrapped/) · [Despliegue](https://github.com/A-PerfectStranger/GitHub-Wrapped/actions/runs/51846586889) · [Comprobaciones de main](https://github.com/A-PerfectStranger/GitHub-Wrapped/actions/workflows/ci.yml?query=branch%3Amain)

| Criterio de aceptación | Resultado | Evidencia |
| --- | --- | --- |
| Escribir una cuenta y pasar de la animación al primer dato en menos de 8 segundos | Cumple | Con búsquedas reales en Chromium, A-PerfectStranger en 2026 tardó 2,18 s y la organización github en 2025 tardó 2,71 s. |
| Recorrer la historia verticalmente | Cumple | Funcionaron rueda, flechas verticales y gestos hacia arriba y abajo. El gesto horizontal y la flecha derecha conservaron la escena. |
| Mostrar una barra continua arriba, sin contador ni títulos de tarjetas | Cumple | Revisión en móvil y escritorio. Los nombres de las escenas se mantienen en las etiquetas de accesibilidad. El pie enlaza al perfil del autor. |
| Doce escenas, transiciones y una canción por escena | Cumple | La demo recorrió los doce MP3 y se detuvo en el universo a los 143,91 s. Al retroceder, Eclipse volvió a sonar desde el inicio. |
| Respetar pausa, silencio y movimiento reducido | Cumple | El reloj del audio se detuvo en pausa. El silencio persistió al avanzar. Dos capturas consecutivas de las órbitas fueron idénticas al reducir el movimiento. |
| Distinguir totales y muestra | Cumple | La búsqueda devolvió 126 commits anuales y la muestra de 100 registró 29 días activos. El calendario permite consultar una fecha y cambia de paleta durante la reproducción. |
| Encontrar una frase y evitar repeticiones inventadas | Cumple | «Merge verified» apareció en nueve títulos de la muestra real después de omitir mensajes automáticos de integración. Hay pruebas de empates, ausencia de títulos y repeticiones dentro de un mismo mensaje. |
| Dar contexto con equivalencias comprensibles | Cumple en cálculo | Una racha de 6 días equivale a unas 96 órbitas. Los 44 commits de fin de semana cubren la mitad de un piano de 88 teclas. Las pruebas incluyen cero, múltiplos y restos. Las referencias del README no se pudieron visitar desde la red de desarrollo. |
| Explorar un sistema planetario con el avatar en el centro | Parcial | La demo mostró el avatar y planetas en movimiento. Seleccionar el cuarto repo mostró 202 commits. La red del entorno bloqueó los avatares reales y se verificó la inicial de respaldo. |
| Admitir tamaños distintos, textos largos y descarga | Cumple | Se probaron 360 × 640, 390 × 844, 812 × 375, 1280 × 720, 1024 × 768 y 768 × 1024, con nombre largo y siete cifras. Se descargó la tarjeta PNG de 1080 × 1350. |
| Gestionar errores y proteger las credenciales | Cumple | Una cuenta inexistente mostró «Usuario no encontrado». Se probaron límites y años vacíos. El paquete contiene 26 recursos de la aplicación y un archivo .nojekyll. |
| Comprobar GitHub Pages | Despliegue correcto | GitHub completó el despliegue de 632c940. La prueba de integración en cada push a main comprueba las respuestas HTTP y compara los 26 recursos byte a byte. |

## Verificación local de los recorridos variables

La tabla anterior corresponde al despliegue previo. Para los cambios locales, la comprobación en Chromium cubrió las doce escenas en 360 × 640, 390 × 844, 812 × 375, 1280 × 720 y 768 × 1024. La consulta pública de A-PerfectStranger para 2026 tardó 2,94 segundos y devolvió 137 commits anuales en esa prueba.

- Al repetir la demo, las doce pistas cambiaron de escena y los doce enlaces a Apple Music cambiaron. Al retroceder se conservaron la pista, el enlace y la frase del recorrido.
- La pausa y el silencio funcionaron. Con la solicitud a iTunes bloqueada, se ocultó la recomendación y continuó la reproducción local.
- Las pruebas de datos comprueban conteos, empates, frases únicas, años sin actividad, respuestas parciales y la separación entre muestra y totales.

## Repetir la evaluación

Ejecuta `npm test` para las pruebas locales. La prueba de producción se ejecuta en GitHub Actions al actualizar main o con `CHECK_PAGES=1 node --test test/pages.test.js`. Para revisar la experiencia visual, abre la [demo](https://a-perfectstranger.github.io/GitHub-Wrapped/?mock=1), pulsa reproducir, cambia de dirección, toca una fecha y selecciona un planeta. Prueba después una cuenta personal y una organización.
