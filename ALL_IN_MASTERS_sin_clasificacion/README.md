# ALL-IN MASTERS — Render בלבד

Proyecto de Texas Hold'em con multijugador mediante Socket.IO.

## Despliegue
- Servicio web Node en Render.
- Build command: `npm install`
- Start command: `npm start`
- Blueprint: `render.yaml`

No incluye clasificación, ranking ni base de datos. El servidor solo retransmite los mensajes de las partidas entre jugadores. Las salas y conexiones activas se mantienen en memoria y se pierden cuando el servidor se reinicia o se duerme.

El plan gratuito de Render puede suspender el servicio por inactividad y tiene límites de uso.
