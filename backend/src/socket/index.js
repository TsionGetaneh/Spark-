const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

const socketHandler = (io) => {
    // Auth middleware for sockets
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;
            if (!token) return next(new Error('Authentication required'));

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
            if (!user) return next(new Error('User not found'));

            socket.userId = user.id;
            socket.user = user;
            next();
        } catch (err) {
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', async (socket) => {
        const userId = socket.userId;
        console.log(`✨ User connected: ${userId}`);

        // Auto-join user's personal room (for direct notifications)
        socket.join(userId);

        // Mark online
        await prisma.user.update({
            where: { id: userId },
            data: { isOnline: true },
        });

        // Notify contacts user is online
        io.emit('user_online', { userId });

        // Join a match or couple room
        socket.on('join_room', ({ roomId }) => {
            socket.join(roomId);
            console.log(`User ${userId} joined room ${roomId}`);
        });

        // Send a message via socket
        socket.on('send_message', async ({ roomId, content, type = 'text' }) => {
            try {
                // Determine if matchId or coupleId
                const match = await prisma.match.findUnique({ where: { id: roomId } }).catch(() => null);
                const couple = !match
                    ? await prisma.couple.findUnique({ where: { id: roomId } }).catch(() => null)
                    : null;

                if (!match && !couple) return;

                const message = await prisma.message.create({
                    data: {
                        senderId: userId,
                        matchId: match ? roomId : null,
                        coupleId: couple ? roomId : null,
                        content,
                        type,
                    },
                    include: {
                        sender: { select: { id: true, name: true, photos: true } },
                    },
                });

                io.to(roomId).emit('new_message', { message });
            } catch (err) {
                console.error('Socket send_message error:', err);
            }
        });

        // Typing indicators
        socket.on('typing', ({ roomId }) => {
            socket.to(roomId).emit('user_typing', { userId });
        });

        socket.on('stop_typing', ({ roomId }) => {
            socket.to(roomId).emit('user_stop_typing', { userId });
        });

        // Pair mood update
        socket.on('pair_mood_update', async ({ coupleId, emoji, label }) => {
            try {
                const couple = await prisma.couple.findUnique({ where: { id: coupleId } });
                if (!couple) return;

                const today = new Date();
                today.setHours(0, 0, 0, 0);

                let pairMood = await prisma.pairMood.findFirst({
                    where: { coupleId, date: { gte: today } },
                });

                const isUserA = couple.userAId === userId;
                const updateData = isUserA
                    ? { userAEmoji: emoji, userALabel: label }
                    : { userBEmoji: emoji, userBLabel: label };

                if (pairMood) {
                    pairMood = await prisma.pairMood.update({
                        where: { id: pairMood.id },
                        data: updateData,
                    });
                } else {
                    pairMood = await prisma.pairMood.create({
                        data: { coupleId, ...updateData },
                    });
                }

                io.to(coupleId).emit('pair_mood_updated', { pairMood });
            } catch (err) {
                console.error('Socket pair_mood_update error:', err);
            }
        });

        // Game move
        socket.on('game_move', async ({ gameId, action, data }) => {
            try {
                const game = await prisma.gameSession.findUnique({ where: { id: gameId } });
                if (!game || !game.isActive) return;

                const move = await prisma.gameMove.create({
                    data: { gameSessionId: gameId, playerId: userId, action, data: data || {} },
                });

                const roomId = game.matchId || game.coupleId;
                io.to(roomId).emit('game_updated', { game, move });
            } catch (err) {
                console.error('Socket game_move error:', err);
            }
        });

        // Disconnect
        socket.on('disconnect', async () => {
            console.log(`User disconnected: ${userId}`);
            try {
                await prisma.user.update({
                    where: { id: userId },
                    data: { isOnline: false, lastSeen: new Date() },
                });
                io.emit('user_offline', { userId });
            } catch (err) {
                console.error('Disconnect update error:', err);
            }
        });
    });
};

module.exports = socketHandler;
