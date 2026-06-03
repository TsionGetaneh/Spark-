const prisma = require('../lib/prisma');
const { truthQuestions, dares, wouldYouRather, trivia, howWellQuestions } = require('../data/gameContent');

const getRandomCard = (type) => {
    switch (type) {
        case 'truth':
            return { type: 'truth', content: truthQuestions[Math.floor(Math.random() * truthQuestions.length)] };
        case 'dare':
            return { type: 'dare', content: dares[Math.floor(Math.random() * dares.length)] };
        case 'would_you_rather': {
            const card = wouldYouRather[Math.floor(Math.random() * wouldYouRather.length)];
            return { type: 'would_you_rather', ...card };
        }
        case 'trivia': {
            const card = trivia[Math.floor(Math.random() * trivia.length)];
            return { type: 'trivia', ...card };
        }
        case 'how_well':
            return { type: 'how_well', content: howWellQuestions[Math.floor(Math.random() * howWellQuestions.length)] };
        default:
            return { type: 'truth', content: truthQuestions[0] };
    }
};

const startGame = async (req, res) => {
    try {
        const { type, matchId, coupleId } = req.body;
        const userId = req.user.id;

        const validTypes = ['truth_dare', 'would_you_rather', 'trivia', 'dare_missions', 'how_well'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({ error: 'Invalid game type' });
        }

        // End any active game for this room
        if (matchId) {
            await prisma.gameSession.updateMany({
                where: { matchId, isActive: true },
                data: { isActive: false },
            });
        }
        if (coupleId) {
            await prisma.gameSession.updateMany({
                where: { coupleId, isActive: true },
                data: { isActive: false },
            });
        }

        const game = await prisma.gameSession.create({
            data: {
                type,
                matchId: matchId || null,
                coupleId: coupleId || null,
                currentTurn: userId,
                state: { cards: [], currentCard: null },
            },
        });

        const roomId = matchId || coupleId;
        req.io.to(roomId).emit('game_updated', { game });

        res.status(201).json(game);
    } catch (err) {
        console.error('Start game error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const getCard = async (req, res) => {
    try {
        const { type } = req.params;
        const card = getRandomCard(type);
        res.json(card);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

const makeMove = async (req, res) => {
    try {
        const { gameId } = req.params;
        const { action, data } = req.body;
        const userId = req.user.id;

        const game = await prisma.gameSession.findUnique({ where: { id: gameId } });
        if (!game) return res.status(404).json({ error: 'Game not found' });
        if (!game.isActive) return res.status(400).json({ error: 'Game is not active' });

        // Create move
        const move = await prisma.gameMove.create({
            data: {
                gameSessionId: gameId,
                playerId: userId,
                action,
                data: data || {},
            },
        });

        // Get next card if action is 'next'
        let newCard = null;
        if (action === 'next' || action === 'draw') {
            const cardType = game.type === 'truth_dare'
                ? (Math.random() > 0.5 ? 'truth' : 'dare')
                : game.type === 'dare_missions'
                    ? 'dare'
                    : game.type === 'how_well'
                        ? 'how_well'
                        : game.type;

            newCard = getRandomCard(cardType);
        }

        // Update game state
        const currentState = game.state || {};
        const updatedGame = await prisma.gameSession.update({
            where: { id: gameId },
            data: {
                state: {
                    ...currentState,
                    currentCard: newCard || currentState.currentCard,
                    lastAction: action,
                    lastPlayerId: userId,
                },
                currentTurn: action === 'next' ? userId : game.currentTurn,
                isActive: action === 'end' ? false : game.isActive,
            },
        });

        const roomId = game.matchId || game.coupleId;
        req.io.to(roomId).emit('game_updated', { game: updatedGame, move });

        res.json({ game: updatedGame, move, newCard });
    } catch (err) {
        console.error('Game move error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { startGame, getCard, makeMove };
