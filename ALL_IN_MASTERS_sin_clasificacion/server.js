const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true }, maxHttpBufferSize: 1e6 });
const PORT = process.env.PORT || 10000;

app.use(express.static(__dirname));
app.get('/health', (_req, res) => res.json({ ok: true }));

// Relevo Socket.IO: mantiene la compatibilidad con el cliente multijugador existente.
const peers = new Map();
const socketPeers = new Map();
const links = new Map();

function removeLink(connectionId, notify = true) {
  const link = links.get(connectionId);
  if (!link) return;
  links.delete(connectionId);
  if (notify) {
    io.to(link.a).emit('relay:closed', { connectionId });
    io.to(link.b).emit('relay:closed', { connectionId });
  }
}

io.on('connection', socket => {
  socket.on('peer:register', ({ peerId } = {}) => {
    if (typeof peerId !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(peerId)) {
      return socket.emit('peer:error', { message: 'Identificador no válido' });
    }
    const existing = peers.get(peerId);
    if (existing && existing !== socket.id) return socket.emit('peer:error', { message: 'Ese código de sala ya está ocupado' });
    peers.set(peerId, socket.id);
    socketPeers.set(socket.id, peerId);
    socket.emit('peer:registered', { peerId });
  });

  socket.on('peer:connect', ({ toPeerId, connectionId } = {}) => {
    const fromPeerId = socketPeers.get(socket.id);
    const target = peers.get(toPeerId);
    if (!fromPeerId || !target) return socket.emit('peer:error', { message: 'No se encontró la sala. Comprueba el código y que el anfitrión siga conectado.' });
    if (typeof connectionId !== 'string' || connectionId.length > 100) return;
    links.set(connectionId, { a: socket.id, b: target });
    io.to(target).emit('peer:incoming', { fromPeerId, connectionId });
    socket.emit('relay:ready', { connectionId });
  });

  socket.on('relay:data', ({ connectionId, data } = {}) => {
    const link = links.get(connectionId);
    if (!link) return;
    const target = link.a === socket.id ? link.b : (link.b === socket.id ? link.a : null);
    if (target) io.to(target).emit('relay:data', { connectionId, data });
  });

  socket.on('relay:close', ({ connectionId } = {}) => removeLink(connectionId, true));
  socket.on('peer:unregister', ({ peerId } = {}) => {
    if (peers.get(peerId) === socket.id) peers.delete(peerId);
    socketPeers.delete(socket.id);
    socket.emit('peer:unregistered', { peerId });
  });
  socket.on('disconnect', () => {
    const peerId = socketPeers.get(socket.id);
    if (peerId && peers.get(peerId) === socket.id) peers.delete(peerId);
    socketPeers.delete(socket.id);
    for (const [id, link] of links) if (link.a === socket.id || link.b === socket.id) removeLink(id, true);
  });
});

server.listen(PORT, '0.0.0.0', () => console.log(`ALL-IN MASTERS listening on ${PORT}`));
