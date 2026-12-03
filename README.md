# Chatbot de turnos: de local a aplicación web real

Asistente web con IA que responde consultas y agenda turnos. El usuario escribe en un chat, el mensaje viaja a un escenario de **Make**, que usa **Gemini** para interpretarlo, guarda el turno en **Supabase** y crea el evento en **Google Calendar**. El front-end está publicado en **Vercel**.

## Demo
- Web pública: https://chatbot-turnos-sand.vercel.app
- Repositorio: https://github.com/luccaarmando-eng/chatbot-turnos

## Arquitectura

```
Navegador / celular
      │  POST {pregunta}
      ▼
Vercel (HTML + CSS + JS estático)
      │  fetch
      ▼
Webhook de Make ──► Gemini (interpreta la consulta)
      │
      ├──► Supabase (consulta disponibilidad / guarda usuario y turno)
      ├──► Google Calendar (crea el evento)
      └──► Respuesta JSON {respuesta} ──► se muestra en el chat
```

| Capa | Tecnología | Rol |
|------|-----------|-----|
| Front-end | HTML, CSS, JavaScript | Interfaz de chat responsive |
| Hosting | Vercel | Publicación con URL pública y HTTPS |
| Automatización | Make | Orquesta IA, base de datos y calendario |
| Base de datos | Supabase (PostgreSQL) | Tablas `usuarios` y `turnos` |
| Calendario | Google Calendar | Evento por cada turno confirmado |
| Control de versiones | GitHub | Código fuente |

## Estructura del repositorio

```
├── index.html     # Interfaz del chat
├── style.css      # Estilos (con media query para móviles)
├── app.js         # Lógica: envía la pregunta al webhook y muestra la respuesta
├── supabase.sql   # Esquema de la base de datos
└── README.md
```

## Base de datos

- **usuarios**: `id`, `nombre`, `email` (único), `telefono`, `created_at`.
- **turnos**: `id`, `usuario_id` (FK → usuarios), `nombre`, `email`, `motivo`, `fecha_hora`, `duracion_min`, `estado` (`confirmado`/`cancelado`), `google_event_id`, `created_at`.
- Índice único parcial `turnos_fecha_unica` para impedir dos turnos confirmados en el mismo horario.

El script completo está en [`supabase.sql`](supabase.sql).

## Escenario de Make

1. **Webhook** recibe `{ "pregunta": "..." }`.
2. **Gemini** interpreta la intención y extrae nombre, fecha y motivo.
3. **Supabase**: verifica disponibilidad y crea el registro en `turnos`.
4. **Google Calendar**: crea el evento y se guarda su `google_event_id`.
5. **Webhook response**: devuelve `{ "respuesta": "..." }` al chat.

## Seguridad

- **RLS activado** en ambas tablas, sin políticas públicas: el navegador nunca accede directo a la base.
- La **service_role key de Supabase** vive solo en la conexión de Make; no está en el repo ni en el front-end.
- El front-end usa `textContent` (no `innerHTML`) para evitar XSS.
- Manejo de errores de red en el chat y `.gitignore` para evitar subir secretos.
- Límite conocido: la URL del webhook es visible en `app.js`. Mejora futura: validar un token/origen en Make o pasar por una función serverless de Vercel.

## Cómo ejecutarlo

**Local:** abrir `index.html` en el navegador (o `npx serve .`).

**Despliegue:** importar el repositorio en [Vercel](https://vercel.com) como proyecto estático (sin build). Cada `git push` redeploya.

## Pruebas realizadas

- Envío de consulta desde la web pública y recepción de respuesta.
- Reserva de un turno: fila creada en Supabase y evento en Google Calendar.
- Prueba completa desde un celular (responsive).
- Mensaje con HTML (`<b>x</b>`) se muestra como texto, sin ejecutarse.
- Error de red: el chat muestra un mensaje en lugar de quedar colgado.

## Mejoras futuras

- Cancelación y reprogramación de turnos.
- Autenticación de usuarios (Supabase Auth).
- Proteger el webhook con token y limitar solicitudes.
