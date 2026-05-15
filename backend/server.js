const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const manuscriptRoutes = require('./routes/manuscripts');
const commentRoutes = require('./routes/comments');
const messageRoutes = require('./routes/messages');
const notificationRoutes = require('./routes/notifications');
const aiRoutes = require('./routes/ai');
const userRoutes = require('./routes/users');
const versionRoutes = require('./routes/versions');

const { startDeadlineCron } = require('./services/cronService');
const User = require('./models/User');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

app.set('io', io);

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/manuscripts', manuscriptRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/users', userRoutes);
app.use('/api/versions', versionRoutes);

app.get('/', (req, res) => res.json({ message: 'QuillNest API v2 Running' }));

// ── PRESENCE TRACKING ────────────────────────────────────────────────────────
// Map: projectId -> Map<userId, { name, avatar, socketId, lastActive }>
const projectPresence = new Map();

const getPresenceList = (projectId) => {
  const room = projectPresence.get(projectId);
  if (!room) return [];
  return Array.from(room.values());
};

const broadcastPresence = (projectId) => {
  io.to(`project-${projectId}`).emit('presence-update', {
    projectId,
    online: getPresenceList(projectId),
  });
};

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Join personal notification room
  socket.on('join-user', (userId) => {
    socket.join(`user-${userId}`);
    socket.userId = userId;
  });

  // Join project room + broadcast presence
  socket.on('join-project', ({ projectId, user }) => {
    socket.join(`project-${projectId}`);
    socket.currentProject = projectId;

    if (!projectPresence.has(projectId)) {
      projectPresence.set(projectId, new Map());
    }
    projectPresence.get(projectId).set(user._id, {
      _id: user._id,
      name: user.name,
      avatar: user.avatar || '',
      role: user.role,
      socketId: socket.id,
      lastActive: new Date(),
    });

    broadcastPresence(projectId);
    console.log(`${user.name} joined project-${projectId}`);
  });

  // Leave project room
  socket.on('leave-project', (projectId) => {
    socket.leave(`project-${projectId}`);
    if (projectPresence.has(projectId) && socket.userId) {
      projectPresence.get(projectId).delete(socket.userId);
      broadcastPresence(projectId);
    }
  });

  // Live typing indicator in workspace
  socket.on('typing-start', ({ projectId, user }) => {
    socket.to(`project-${projectId}`).emit('user-typing', { user, isTyping: true });
  });

  socket.on('typing-stop', ({ projectId, user }) => {
    socket.to(`project-${projectId}`).emit('user-typing', { user, isTyping: false });
  });

  // Cursor tracking
  socket.on('cursor-move', ({ projectId, user, position }) => {
    socket.to(`project-${projectId}`).emit('cursor-update', { userId: user._id, name: user.name, position });
  });

  // Editing status (pulsing ring)
  socket.on('editing-status', ({ projectId, userId, isEditing }) => {
    if (projectPresence.has(projectId) && projectPresence.get(projectId).has(userId)) {
      projectPresence.get(projectId).get(userId).isEditing = isEditing;
      broadcastPresence(projectId);
    }
  });

  // Group chat
  socket.on('new-message', (data) => {
    io.to(`project-${data.projectId}`).emit('new-message', data);
  });

  // Disconnection — clean presence
  socket.on('disconnect', () => {
    if (socket.currentProject && socket.userId) {
      const room = projectPresence.get(socket.currentProject);
      if (room) {
        room.delete(socket.userId);
        broadcastPresence(socket.currentProject);
      }
    }
    console.log('Client disconnected:', socket.id);
  });
});

// MongoDB + Server startup
const startServer = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('🔄 Attempting to start In-Memory MongoDB for development...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('✅ In-Memory MongoDB connected at:', mongoUri);
      console.log('⚠️ WARNING: Data will NOT be persisted across server restarts.');
    } catch (memErr) {
      console.error('❌ Failed to start In-Memory MongoDB:', memErr.message);
      process.exit(1);
    }
  }

  // Seed Admin User
  try {
    const adminExists = await User.findOne({ role: 'Admin' });
    if (!adminExists) {
      await User.create({
        name: 'Jeeva Admin',
        email: 'admin@quillnest.com',
        password: 'password123',
        role: 'Admin'
      });
      console.log('👤 Default Admin Created: admin@quillnest.com / password123');
    }
  } catch (seedErr) {
    console.error('⚠️ Seeding error:', seedErr.message);
  }

  server.listen(process.env.PORT || 5000, () => {
    console.log(`🚀 QuillNest server running on port ${process.env.PORT || 5000}`);
    startDeadlineCron(io);
  });
};

startServer();
