const express = require('express');
const router = express.Router();
const prisma = require('../config/database');
const { protect, requirePermission } = require('../middleware/authMiddleware');

const adminRouter = express.Router();

// Dashboard (stats & active quizzes)
router.get('/dashboard', protect, requirePermission('dashboard.view'), async (req, res) => {
    try {
        const totalQuizzes = await prisma.quiz.count();
        const totalQuestions = await prisma.question.count();

        // Fetch active quizzes (top 5)
        const activeQuizzes = await prisma.quiz.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { questions: true }
                }
            }
        });

        res.render('dashboard', {
            stats: {
                totalQuizzes,
                totalQuestions
            },
            activeQuizzes,
            path: 'dashboard'
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).send('Internal Server Error');
    }
});

// Gacha settings (with booth reference)
router.get('/gacha', protect, requirePermission('gacha.settings'), async (req, res) => {
    try {
        const logs = await prisma.gachaLog.findMany({
            orderBy: { createdAt: 'desc' },
            take: 20,
            include: { booth: true }
        });

        res.render('gacha/settings', {
            logs,
            success: null,
            path: 'gacha'
        });
    } catch (error) {
        console.error('getSettings error:', error);
        res.status(500).send('Internal Server Error');
    }
});

// Log score (with booth reference)
router.post('/gacha/log', protect, requirePermission('gacha.settings'), async (req, res) => {
    const { quizId, score, totalQuestions } = req.body;

    try {
        if (quizId === undefined || score === undefined) {
            return res.status(400).json({ error: 'quizId and score are required' });
        }

        const parsedScore = parseInt(score);
        const parsedQuizId = parseInt(quizId);
        const parsedTotalQuestions = totalQuestions ? parseInt(totalQuestions) : null;

        if (isNaN(parsedScore) || parsedScore < 0 || isNaN(parsedQuizId)) {
            return res.status(400).json({ error: 'Invalid score or quizId' });
        }

        await prisma.gachaLog.create({
            data: {
                quizId: parsedQuizId,
                score: parsedScore,
                totalQuestions: parsedTotalQuestions
            }
        });

        res.json({ success: true });
    } catch (error) {
        console.error('postLog error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;