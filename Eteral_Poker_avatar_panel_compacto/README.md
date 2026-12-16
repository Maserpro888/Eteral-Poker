# Eteral Póker — Render gratuito

Proyecto de Texas Hold'em con multijugador mediante Socket.IO.

## Despliegue
- Servicio web Node en Render.
- Build command: `npm install`
- Start command: `npm start`
- Blueprint: `render.yaml`

Incluye avatares personalizables para el jugador y avatares aleatorios para los bots, con animaciones faciales y reacciones a las jugadas. No incluye clasificación ni ranking de victorias.

Los logros, el nombre del jugador y la personalización del avatar se guardan en el almacenamiento local del navegador del dispositivo. Las salas y conexiones activas se mantienen en memoria y se pierden cuando el servidor se reinicia o se duerme.

El plan gratuito de Render puede suspender el servicio por inactividad y tiene límites de uso.
