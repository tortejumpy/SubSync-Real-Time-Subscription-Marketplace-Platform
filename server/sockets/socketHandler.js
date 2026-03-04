const jwt = require('jsonwebtoken');
const Chat = require('../models/Chat');
const User = require('../models/User');

// Map: subscriptionId -> Set of { socketId, userId, name }
const roomUsers = new Map();

const socketHandler = (io) => {
    // Auth middleware for Socket.io
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;
            if (!token) return next(new Error('Authentication error'));

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('name email');
            if (!user) return next(new Error('User not found'));

            socket.userId = user._id.toString();
            socket.userName = user.name;
            next();
        } catch (err) {
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`🔌 Socket connected: ${socket.id} (${socket.userName})`);

        // ─── Join a chat room ───────────────────────────────────────────────
        socket.on('joinRoom', async ({ subscriptionId }) => {
            socket.join(subscriptionId);

            // Track room users
            if (!roomUsers.has(subscriptionId)) roomUsers.set(subscriptionId, new Map());
            roomUsers.get(subscriptionId).set(socket.id, { userId: socket.userId, name: socket.userName });

            const activeUsers = Array.from(roomUsers.get(subscriptionId).values());

            // Notify room
            socket.to(subscriptionId).emit('userConnected', {
                userId: socket.userId,
                name: socket.userName,
                activeUsers,
            });

            // Send active users back to joining client
            socket.emit('activeUsers', { activeUsers });

            // Send system message
            const systemMsg = {
                messageType: 'system',
                message: `${socket.userName} joined the chat`,
                timestamp: new Date().toISOString(),
            };
            io.to(subscriptionId).emit('receiveMessage', systemMsg);

            console.log(`👥 ${socket.userName} joined room: ${subscriptionId}`);
        });

        // ─── Send a message ─────────────────────────────────────────────────
        socket.on('sendMessage', async ({ subscriptionId, message }) => {
            if (!message || !message.trim()) return;

            try {
                const chat = await Chat.create({
                    subscriptionId,
                    sender: socket.userId,
                    message: message.trim(),
                });

                const payload = {
                    _id: chat._id,
                    sender: { _id: socket.userId, name: socket.userName },
                    message: chat.message,
                    timestamp: chat.createdAt,
                    messageType: 'text',
                };

                io.to(subscriptionId).emit('receiveMessage', payload);

                // ─── Notification to subscription owner ────────────────────────
                // Notify all other sockets (non-room-members) with a notification event
                socket.to(`notify_${subscriptionId}`).emit('notification', {
                    type: 'new_message',
                    subscriptionId,
                    from: socket.userName,
                    message: `New message in subscription chat`,
                });
            } catch (err) {
                console.error('Message save error:', err);
                socket.emit('error', { message: 'Failed to send message.' });
            }
        });

        // ─── Watch notifications for a subscription ─────────────────────────
        socket.on('watchNotifications', ({ subscriptionId }) => {
            socket.join(`notify_${subscriptionId}`);
        });

        // ─── Leave a room ────────────────────────────────────────────────────
        socket.on('leaveRoom', ({ subscriptionId }) => {
            socket.leave(subscriptionId);
            _removeUserFromRoom(socket, subscriptionId, io);
        });

        // ─── Disconnect ───────────────────────────────────────────────────────
        socket.on('disconnect', () => {
            // Remove from all rooms
            roomUsers.forEach((users, subscriptionId) => {
                if (users.has(socket.id)) {
                    _removeUserFromRoom(socket, subscriptionId, io);
                }
            });
            console.log(`❌ Socket disconnected: ${socket.id}`);
        });
    });
};

function _removeUserFromRoom(socket, subscriptionId, io) {
    const room = roomUsers.get(subscriptionId);
    if (!room) return;
    room.delete(socket.id);
    if (room.size === 0) roomUsers.delete(subscriptionId);

    const activeUsers = room ? Array.from(room.values()) : [];

    socket.to(subscriptionId).emit('userDisconnected', {
        userId: socket.userId,
        name: socket.userName,
        activeUsers,
    });

    const systemMsg = {
        messageType: 'system',
        message: `${socket.userName} left the chat`,
        timestamp: new Date().toISOString(),
    };
    io.to(subscriptionId).emit('receiveMessage', systemMsg);
}

module.exports = socketHandler;
