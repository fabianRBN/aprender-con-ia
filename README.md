# Aprender con IA

Aplicación web de **demostración** de un asistente escolar para consultas, explicaciones y repaso de lo aprendido. Propuesta para explorar con una institución de Saquisilí, Cotopaxi, Ecuador.

**Aplicación:** [fabianrbn.github.io/aprender-con-ia](https://fabianrbn.github.io/aprender-con-ia/)

La experiencia comienza con una pregunta del alumno. Muestra primero una explicación y después una respuesta. Un repaso breve se prepara a partir de los temas consultados; los aciertos suman puntos y permiten recorrer un canje de reconocimiento con validación docente de ejemplo.

## Qué permite esta entrega

- Consultar ejemplos de mamíferos, fotosíntesis, división y ortografía. Las preguntas sin un ejemplo preparado se identifican claramente: **no hay un modelo de IA conectado**.
- Practicar tres preguntas sobre los temas consultados, corregir un intento y volver a una explicación.
- Obtener diez puntos por pregunta resuelta, como máximo treinta por repaso diario. Reabrir o recargar no duplica puntos.
- Conservar avance, saldo y canjes en el navegador. Un nuevo día permite otro repaso y conserva los puntos acumulados.
- Reservar treinta puntos al solicitar un reconocimiento y validar el canje una sola vez en la vista Docente. El código mostrado es de demostración.
- Revisar un reporte con perfiles ficticios. Ana refleja el recorrido de este navegador; los demás perfiles son ejemplos.
- Probar un aviso dentro de la aplicación y una vista familiar. No se envían notificaciones reales.
- Utilizar los ejemplos sin conexión después de la primera carga y borrar el avance desde **Datos y reinicio**.

Las vistas son partes de una misma demostración local. El selector de actor **no es autenticación**, no existen cuentas privadas ni sincronización entre teléfonos o aulas. No usar esta entrega como registro escolar con datos reales.

## Pantallas de la aplicación

[Preguntar](docs/screenshots/preguntar.png), [explicación y respuesta](docs/screenshots/respuesta.png), [repaso](docs/screenshots/trivia.png) y [reporte docente](docs/screenshots/docente.png).

## Ejecutar localmente

Requisitos: Node.js 22 o posterior y npm.

```bash
npm ci
npm run build
npm start
```

Abrir `http://127.0.0.1:4173/aprender-con-ia/`. Las rutas relativas permiten publicar bajo el nombre de un repositorio de GitHub Pages.

## Pruebas

```bash
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Las pruebas cubren selección de temas, corrección, idempotencia de puntos, conservación del avance, cambio de día, reserva y validación del canje, texto no confiable y navegación sin conexión. Las pruebas del navegador usan Chromium; se puede indicar `LOCAL_CHROME` con la ruta de Chrome instalado.

## Despliegue

El repositorio publica mediante `.github/workflows/pages.yml` cuando cambia `main` o al ejecutar el flujo manualmente. Los pull requests ejecutan la validación sin desplegar.

El pipeline instala las versiones fijadas, construye `dist/`, ejecuta pruebas de reglas y de navegador, sube el artefacto estático y despliega en el entorno `github-pages`. Las acciones oficiales están fijadas por identificador de commit. La fuente de Pages debe ser **GitHub Actions**.

No se necesitan claves de IA ni secretos para desplegar esta demostración. El workflow utiliza el token temporal y la identidad de despliegue que proporciona GitHub Actions. No introducir claves de proveedores en el frontend, en archivos públicos ni en `localStorage`.

## Organización

```text
src/                 Interfaz, temas preparados, reglas y almacenamiento
public/              Página, estilos, manifiesto y service worker
vendor/              Iconos Lucide y licencia de terceros
scripts/             Construcción y servidor local
tests/               Pruebas de reglas, entrega y navegador
.github/workflows/   Validación y publicación en Pages
```

El texto libre de las consultas vive en memoria. Al guardar el estado se conservan identificadores de temas, progreso de ejemplo, configuración y canjes, no el texto de las preguntas. Los datos locales pueden ser modificados por quien controla el dispositivo: no constituyen un registro fiable de premios reales.

## Evolución al piloto institucional

La conexión a una IA debe pasar por un servicio seguro, con autenticación, autorizaciones por curso y políticas institucionales. Los puntos, canjes y reportes reales requieren almacenamiento y validación en servidor. La personalización completa por currículo, institución y edad requiere materiales aprobados, reglas de respuesta y evaluación pedagógica. Ver [alcance y arquitectura](docs/ARQUITECTURA.md).

Publicar la demo no autoriza un piloto con menores ni demuestra aprendizaje. La institución debe acordar la modalidad, los contenidos y la gestión de datos antes de un uso real.

Los iconos se distribuyen localmente con [Lucide 1.90.0](https://lucide.dev/), conservando su [licencia](vendor/LUCIDE-LICENSE) y el registro de integridad en `vendor/metadata.json`.
