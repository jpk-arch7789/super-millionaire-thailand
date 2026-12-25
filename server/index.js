import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import cors from 'cors';
import { Server } from 'socket.io';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', game: 'Super Millionaire Thailand 3D' });
});

// Serve built PWA frontend in production (single unified URL for PWA + Socket.IO!)
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/socket.io')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

const PLAYER_COLORS = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#EC4899'];
const rooms = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

io.on('connection', (socket) => {
  socket.on('create_room', ({ playerName, token, startingCash = 150000 }) => {
    let roomCode = generateRoomCode();
    while (rooms.has(roomCode)) roomCode = generateRoomCode();

    const player = {
      id: socket.id,
      name: playerName || 'หัวหน้าห้อง',
      color: PLAYER_COLORS[0],
      token: token || 'tuktuk',
      isAI: false,
      position: 0,
      lapsCompleted: 0,
      cash: startingCash,
      loan: 0,
      loanRoundsLeft: 0,
      inJail: false,
      jailTurns: 0,
      getOutOfJailCards: 0,
      bankrupt: false,
      unlockedTreasures: [],
    };

    rooms.set(roomCode, {
      code: roomCode,
      hostId: socket.id,
      startingCash,
      players: [player],
      lastState: null,
    });

    socket.join(roomCode);
    socket.emit('room_created', { roomCode, playerId: socket.id, players: [player] });
  });

  socket.on('join_room', ({ roomCode, playerName, token }) => {
    const code = String(roomCode || '').toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) {
      socket.emit('room_error', { message: `ไม่พบห้องรหัส ${code}` });
      return;
    }
    if (room.players.length >= 6) {
      socket.emit('room_error', { message: 'ห้องเต็มแล้ว (สูงสุด 6 คน)' });
      return;
    }

    const player = {
      id: socket.id,
      name: playerName || `ผู้เล่น ${room.players.length + 1}`,
      color: PLAYER_COLORS[room.players.length % PLAYER_COLORS.length],
      token: token || 'elephant',
      isAI: false,
      position: 0,
      lapsCompleted: 0,
      cash: room.startingCash,
      loan: 0,
      loanRoundsLeft: 0,
      inJail: false,
      jailTurns: 0,
      getOutOfJailCards: 0,
      bankrupt: false,
      unlockedTreasures: [],
    };

    room.players.push(player);
    socket.join(code);
    socket.emit('room_joined', { roomCode: code, playerId: socket.id, players: room.players });
    io.to(code).emit('room_updated', { players: room.players });

    if (room.lastState) {
      socket.emit('state_synced', room.lastState);
    }
  });

  socket.on('roll_dice', ({ roomCode, power }) => {
    socket.to(roomCode).emit('dice_rolled_remote', { power });
  });

  socket.on('sync_state', ({ roomCode, state }) => {
    const room = rooms.get(roomCode);
    if (room) {
      room.lastState = state;
      if (state.players) room.players = state.players;
    }
    socket.to(roomCode).emit('state_synced', state);
  });

  socket.on('send_reaction', ({ roomCode, bubble }) => {
    socket.to(roomCode).emit('reaction_received', bubble);
  });

  socket.on('disconnect', () => {
    for (const [code, room] of rooms.entries()) {
      const exists = room.players.some((p) => p.id === socket.id);
      if (exists && !room.lastState) {
        room.players = room.players.filter((p) => p.id !== socket.id);
        if (room.players.length === 0) {
          rooms.delete(code);
        } else {
          io.to(code).emit('room_updated', { players: room.players });
        }
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🎲 Super Millionaire Thailand Server running on port ${PORT}`);
});
