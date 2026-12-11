# Alcance y arquitectura de la demostración

## Flujo principal

```mermaid
flowchart LR
  A[Alumno escribe una consulta] --> B[Explicación breve]
  B --> C[Respuesta y ejemplos]
  C --> D[Temas consultados en el día]
  D --> E[Aviso de repaso de ejemplo]
  E --> F[Trivia de tres preguntas]
  F --> G[Retroalimentación y corrección]
  G --> H[Puntos de práctica]
  H --> I[Solicitud de reconocimiento]
  I --> J[Validación docente de ejemplo]
  F --> K[Reporte de avance del curso]
```

La interfaz infantil tiene dos secciones: **Preguntar** y **Repasar**. Los premios se consultan desde el saldo. La explicación precede a la respuesta; se permite seguir preguntando. El alumno no necesita recorrer un tablero ni completar una actividad fija antes de consultar.

## Implementación publicada

```mermaid
flowchart TB
  G[Repositorio GitHub] --> T[Pipeline: construir y probar]
  T --> P[GitHub Pages]
  P --> W[Navegador del visitante]
  W --> C[Ejemplos preparados en JavaScript]
  W --> L[Avance local en el dispositivo]
  W --> S[Cache para trabajar sin conexión]
```

GitHub Pages entrega archivos estáticos. La biblioteca de iconos se sirve desde el propio sitio. No hay un modelo de IA, una base escolar ni un sistema de envío de avisos conectados. La demostración no transmite el texto de las preguntas a un proveedor.

El estado se conserva por navegador. Las vistas de Alumno, Docente y Familia comparten ese mismo estado. El reporte incluye cuatro perfiles ficticios; el avance de Ana procede de la interacción local. El aviso se activa con **Probar aviso**. Los códigos de reconocimiento no son QR válidos.

## Reglas de la demo

- Una trivia diaria de tres preguntas, preparada al iniciar el repaso a partir de los temas consultados hasta ese momento.
- Diez puntos por pregunta resuelta, una sola vez por día e índice de pregunta. Un error permite corregir sin descontar puntos.
- La trivia en curso conserva sus temas. Consultar otro tema después de iniciarla no modifica ni reinicia el repaso ya generado.
- Al solicitar un reconocimiento se reservan treinta puntos. El docente de ejemplo confirma el canje una vez.
- El nuevo día se calcula con la zona `America/Guayaquil`. Conserva los puntos y los canjes; comienza nuevas consultas y un nuevo repaso.
- El almacenamiento conserva identificadores de temas, no las preguntas libres. Reiniciar elimina el estado local.

Estas reglas ilustran la experiencia. Sus valores no son metas pedagógicas validadas ni mecanismos resistentes a manipulación del dispositivo.

## Servicio institucional futuro

```mermaid
flowchart LR
  A[Aplicación web] --> B[Acceso y autorizaciones por curso]
  B --> C[Servicio seguro del asistente]
  C --> D[Materiales y reglas institucionales]
  C --> E[Proveedor de IA]
  C --> F[Control de respuestas]
  F --> A
  B --> G[Registro de práctica y puntos]
  G --> H[Reportes y canjes docentes]
```

La institución define edad, grado, currículo, condiciones y responsables. El servicio debe aplicar esas reglas a consultas de distintas materias y devolver explicaciones y respuestas comprensibles. La validación con menores depende del acuerdo institucional y de las condiciones pedagógicas y de datos correspondientes.

La evaluación del piloto debe comprobar comprensión y transferencia mediante actividades nuevas sin ayuda. Participar o acertar en una trivia no demuestra por sí solo aprendizaje ni permite diagnosticar dificultades.
