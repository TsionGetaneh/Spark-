require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const socketHandler = require('./socket');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const discoverRoutes = require('./routes/discover');
const matchRoutes = require('./routes/matches');
const coupleRoutes = require('./routes/couples');
const messageRoutes = require('./routes/messages');
const gameRoutes = require('./routes/games');
const photoRoutes = require('./routes/photos');
const feltRoutes = require('./routes/felt');
const dayRoutes = require('./routes/days');
const moodRoutes = require('./routes/moods');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Attach io to req
app.use((req, _res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/discover', discoverRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/couples', coupleRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/felt', feltRoutes);
app.use('/api/days', dayRoutes);
app.use('/api/moods', moodRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', app: 'Spark ✨' }));

// Socket.io
socketHandler(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✨ Spark backend running on port ${PORT}`);
});
