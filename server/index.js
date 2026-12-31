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
  res.json({ status: 'ok', game: 'Super Millionaire Thailand 2D v2' });
});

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
// Track socket.id -> { roomCode, clientId }
const socketSessions = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

io.on('connection', (socket) => {
  socket.on('create_room', ({ clientId, playerName, token, startingCash = 150000 }) => {
    const pid = clientId || socket.id;
    let roomCode = generateRoomCode();
    while (rooms.has(roomCode)) roomCode = generateRoomCode();

    const player = {
      id: pid,
      name: playerName || 'หัวหน้าห้อง',
      color: PLAYER_COLORS[0],
      token: token || 'tuktuk',
      isAI: false,
      connected: true,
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
      hostId: pid,
      startingCash,
      players: [player],
      lastState: null,
    });

    socketSessions.set(socket.id, { roomCode, clientId: pid });
    socket.join(roomCode);
    socket.emit('room_created', { roomCode, playerId: pid, hostId: pid, players: [player] });
  });

  socket.on('join_room', ({ roomCode, clientId, playerName, token }) => {
    const code = String(roomCode || '').toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) {
      socket.emit('room_error', { message: `ไม่พบห้องรหัส ${code} (ห้องอาจปิดไปแล้ว)` });
      return;
    }

    const pid = clientId || socket.id;

    // Check if this clientId is ALREADY in the room -> Seamless Reconnect to the EXACT SAME player!
    const existing = room.players.find((p) => p.id === pid);
    if (existing) {
      existing.connected = true;
      if (room.lastState && Array.isArray(room.lastState.players)) {
        room.lastState.players = room.lastState.players.map((p) =>
          p.id === pid ? { ...p, connected: true } : p
        );
      }
      socketSessions.set(socket.id, { roomCode: code, clientId: pid });
      socket.join(code);
      socket.emit('room_joined', {
        roomCode: code,
        playerId: pid,
        hostId: room.hostId,
        players: room.players,
        reconnected: true,
      });
      if (room.lastState) {
        socket.emit('state_synced', room.lastState);
      }
      io.to(code).emit('room_updated', { players: room.players, hostId: room.hostId });
      return;
    }

    // If match already started, don't create a random new mid-game player
    if (room.lastState && room.lastState.screen === 'playing') {
      socket.emit('room_error', { message: 'ห้องนี้เริ่มเกมไปแล้ว (เฉพาะผู้เล่นเดิมที่หลุดจึงจะกลับเข้าห้องได้)' });
      return;
    }

    if (room.players.length >= 6) {
      socket.emit('room_error', { message: 'ห้องเต็มแล้ว (สูงสุด 6 คน)' });
      return;
    }

    const player = {
      id: pid,
      name: playerName || `ผู้เล่น ${room.players.length + 1}`,
      color: PLAYER_COLORS[room.players.length % PLAYER_COLORS.length],
      token: token || 'elephant',
      isAI: false,
      connected: true,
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
    socketSessions.set(socket.id, { roomCode: code, clientId: pid });
    socket.join(code);
    socket.emit('room_joined', {
      roomCode: code,
      playerId: pid,
      hostId: room.hostId,
      players: room.players,
      reconnected: false,
    });
    io.to(code).emit('room_updated', { players: room.players, hostId: room.hostId });
  });

  socket.on('roll_dice', ({ roomCode, d1, d2, power }) => {
    socket.to(roomCode).emit('dice_rolled_remote', { d1, d2, power });
  });

  socket.on('sync_state', ({ roomCode, state }) => {
    const room = rooms.get(roomCode);
    if (room) {
      // Preserve server-tracked connected flags when syncing state
      const connectedMap = new Map(room.players.map((p) => [p.id, p.connected !== false]));
      if (Array.isArray(state.players)) {
        state.players = state.players.map((p) => ({
          ...p,
          connected: connectedMap.has(p.id) ? connectedMap.get(p.id) : true,
        }));
        room.players = state.players;
      }
      room.lastState = state;
    }
    socket.to(roomCode).emit('state_synced', state);
  });

  socket.on('send_reaction', ({ roomCode, bubble }) => {
    socket.to(roomCode).emit('reaction_received', bubble);
  });

  socket.on('cash_transfer', ({ roomCode, transfer }) => {
    socket.to(roomCode).emit('cash_transfer_received', transfer);
  });

  socket.on('submit_election_ballot', ({ roomCode, ballot }) => {
    io.to(roomCode).emit('election_ballot_received', ballot);
  });

  socket.on('submit_hilo_bet', ({ roomCode, bet }) => {
    io.to(roomCode).emit('hilo_bet_received', bet);
  });

  socket.on('submit_endgame_vote', ({ roomCode, playerId, choice }) => {
    io.to(roomCode).emit('endgame_vote_received', { playerId, choice });
  });

  socket.on('disconnect', () => {
    const sess = socketSessions.get(socket.id);
    socketSessions.delete(socket.id);
    if (!sess) return;

    const room = rooms.get(sess.roomCode);
    if (!room) return;

    // Mark player as temporarily disconnected instead of deleting them!
    // That way when they refresh/reopen, they immediately take back their exact character!
    const target = room.players.find((p) => p.id === sess.clientId);
    if (target) {
      target.connected = false;
    }
    if (room.lastState && Array.isArray(room.lastState.players)) {
      room.lastState.players = room.lastState.players.map((p) =>
        p.id === sess.clientId ? { ...p, connected: false } : p
      );
    }

    io.to(sess.roomCode).emit('room_updated', { players: room.players, hostId: room.hostId });
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🎲 Super Millionaire Thailand 2D Server running on port ${PORT}`);
});
