const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const dotenv = require('dotenv');

dotenv.config();

const authRoutes = require('./routes/auth');
const seatRoutes = require('./routes/seats');
const adminRoutes = require('./routes/admin');
const Seat = require('./models/Seat');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Adjust for production
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

// Root Route
app.get('/', (req, res) => {
    res.send('Cinema Booking System API is running...');
});

// Database Connection
const { MongoMemoryServer } = require('mongodb-memory-server');

// Database Connection
const User = require('./models/User'); // Ensure Model is imported
const bcrypt = require('bcryptjs');

// Database Connection
const connectDB = async () => {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/cinema';
    let connectionSuccess = false;

    try {
        console.log('Trying local MongoDB...');
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        console.log('MongoDB Connected');
        connectionSuccess = true;
    } catch (err) {
        console.log('Local MongoDB connection failed. Attempting to start in-memory database...');
        try {
            const mongod = await MongoMemoryServer.create();
            const memoryUri = mongod.getUri();
            await mongoose.connect(memoryUri);
            console.log('In-memory MongoDB Connected at', memoryUri);
            connectionSuccess = true;
        } catch (memErr) {
            console.error('Final MongoDB connection error:', memErr);
            console.log('Retrying in 5 seconds...');
            setTimeout(connectDB, 5000);
        }
    }

    if (connectionSuccess) {
        // Seed Admin User
        try {
            const adminExists = await User.findOne({ username: 'admin' });
            if (!adminExists) {
                const hashedPassword = await bcrypt.hash('admin', 10);
                const adminUser = new User({
                    username: 'admin',
                    password: hashedPassword,
                    isAdmin: true
                });
                await adminUser.save();
                console.log('Admin user seeded: admin / admin');
            }
        } catch (e) {
            console.error('Failed to seed admin user', e);
        }
    }
};

connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/seats', seatRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/movies', require('./routes/movies'));

// Socket.io Logic
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Join Room
    socket.on('join_room', ({ movieId, date, showtime }) => {
        const room = `${movieId}_${date}_${showtime}`;
        socket.join(room);
        console.log(`Socket ${socket.id} joined ${room}`);

        // Ideally send current locks for this room
        // For now, relies on client state or simple broadcast
    });

    socket.on('disconnect', async () => {
        console.log('Client disconnected:', socket.id);
        // TODO: Release locks held by this socket
    });

    socket.on('request_lock', async ({ seatId, userId, movieId, date, showtime }) => {
        const room = `${movieId}_${date}_${showtime}`;
        // Broadcast lock to everyone in room EXCEPT sender (sender updates optimistically or waits for ack)
        // Actually, broadcast to EVERYONE including sender to confirm lock
        io.to(room).emit('seat_locked', { seatId, lockedBy: userId });
    });

    socket.on('release_lock', async ({ seatId, userId, movieId, date, showtime }) => {
        const room = `${movieId}_${date}_${showtime}`;
        io.to(room).emit('seat_released', { seatId });
    });
});

// Make io accessible in routes
app.set('io', io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
