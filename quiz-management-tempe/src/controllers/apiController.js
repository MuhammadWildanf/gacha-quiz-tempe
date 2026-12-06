const prisma = require('../config/database');

const questionBags = {};

// 1. UPDATE: Tambahkan parameter lang agar antrean soal ID dan EN terpisah
const getBalancedRandomQuestions = (questions, limit = 10, quizId = 'default', lang = 'id') => {
    const bagKey = `${quizId}_${lang}`;

    if (limit <= 0 || limit >= questions.length) {
        const all = [...questions];
        for (let i = all.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [all[i], all[j]] = [all[j], all[i]];
        }
        return all;
    }

    if (!questionBags[bagKey]) {
        questionBags[bagKey] = [];
    }

    const createNewShuffledBatch = () => {
        const grouped = {};
        const priority = [];
        const priorityIds = new Set();

        questions.forEach(q => {
            const catKey = q.categoryId ? q.categoryId : 'uncategorized';
            if (!grouped[catKey]) grouped[catKey] = [];
            grouped[catKey].push(q);
        });

        for (const catKey in grouped) {
            const list = grouped[catKey];
            const picked = list[Math.floor(Math.random() * list.length)];
            priority.push(picked);
            priorityIds.add(picked.id);
        }

        for (let i = priority.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [priority[i], priority[j]] = [priority[j], priority[i]];
        }

        const rest = questions.filter(q => !priorityIds.has(q.id));
        for (let i = rest.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [rest[i], rest[j]] = [rest[j], rest[i]];
        }

        return [...priority, ...rest];
    };

    while (questionBags[bagKey].length < limit) {
        const newBatch = createNewShuffledBatch();
        const existingIds = new Set(questionBags[bagKey].map(q => q.id));

        const nonDuplicate = newBatch.filter(q => !existingIds.has(q.id));
        const duplicate = newBatch.filter(q => existingIds.has(q.id));

        questionBags[bagKey].push(...nonDuplicate, ...duplicate);
    }

    const selected = questionBags[bagKey].splice(0, limit);

    for (let i = selected.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [selected[i], selected[j]] = [selected[j], selected[i]];
    }

    return selected;
};

// 2. UPDATE BARU: Helper untuk memformat response sesuai bahasa (?lang=id atau ?lang=en)
const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

// Fisher-Yates: acak urutan pilihan jawaban, lalu correctAnswer ikut disesuaikan
const shuffleAnswers = (answers) => {
    const shuffled = [...answers];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

// Untuk ?lang=en, jangan pernah mengirim soal yang terjemahannya belum lengkap.
// Jika tidak difilter, field kosong akan jatuh ke fallback bahasa Indonesia.
const isReadyForEnglish = (q) =>
    hasText(q.questionEn) &&
    Array.isArray(q.answers) &&
    q.answers.length > 0 &&
    q.answers.every(a => hasText(a.answerTextEn)) &&
    (!q.category || hasText(q.category.nameEn));

const formatQuizResponse = (quiz, req) => {
    const lang = req.query.lang === 'en' ? 'en' : 'id';
    const limit = req.query.limit !== undefined ? parseInt(req.query.limit) : 10;

    const sourceQuestions = lang === 'en'
        ? quiz.questions.filter(isReadyForEnglish)
        : quiz.questions;

    const randomQuestions = getBalancedRandomQuestions(sourceQuestions, limit, quiz.id, lang);

    const formattedQuestions = randomQuestions.map(q => {
        // PASTIKAN nama field Inggris di bawah (answerTextEn, questionEn, nameEn) sesuai dengan schema.prisma Anda
        const answerOptions = q.answers.map(a => ({
            text: lang === 'en' && a.answerTextEn ? a.answerTextEn : a.answerText,
            isCorrect: a.isCorrect
        }));
        const shuffledOptions = shuffleAnswers(answerOptions);
        const answersList = shuffledOptions.map(o => o.text);
        // Index diambil setelah diacak, jadi jawaban benar tetap menunjuk teks yang tepat
        const correctAnswerIndex = shuffledOptions.findIndex(o => o.isCorrect);

        let categoryName = "Uncategorized";
        if (q.category) {
            categoryName = lang === 'en' && q.category.nameEn ? q.category.nameEn : q.category.name;
        }

        return {
            id: q.id,
            categoryName,
            question: lang === 'en' && q.questionEn ? q.questionEn : q.question,
            image: q.image ? `${req.protocol}://${req.get('host')}${q.image}` : null,
            timer: q.timer,
            answers: answersList,
            correctAnswer: correctAnswerIndex >= 0 ? correctAnswerIndex : 0
        };
    });

    return {
        id: quiz.id,
        title: lang === 'en' && quiz.titleEn ? quiz.titleEn : quiz.title,
        description: lang === 'en' && quiz.descriptionEn ? quiz.descriptionEn : quiz.description,
        questions: formattedQuestions
    };
};

// 3. UPDATE: Sesuaikan daftar kuis aktif dengan bahasa
const getActiveQuizzes = async (req, res) => {
    const lang = req.query.lang === 'en' ? 'en' : 'id';
    try {
        const quizzes = await prisma.quiz.findMany({
            where: { status: true },
            orderBy: { createdAt: 'desc' }
        });

        const formatted = quizzes.map(q => ({
            id: q.id,
            title: lang === 'en' && q.titleEn ? q.titleEn : q.title,
            description: lang === 'en' && q.descriptionEn ? q.descriptionEn : q.description,
            createdAt: q.createdAt
        }));

        res.json(formatted);
    } catch (error) {
        console.error('getActiveQuizzes error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// 4. UPDATE: Gunakan formatQuizResponse
const getQuizForUnity = async (req, res) => {
    const { id } = req.params;

    try {
        const quiz = await prisma.quiz.findFirst({
            where: { id: parseInt(id), status: true },
            include: { questions: { include: { answers: true, category: true } } }
        });

        if (!quiz) return res.status(404).json({ error: 'Quiz not found or inactive' });

        res.json(formatQuizResponse(quiz, req));
    } catch (error) {
        console.error('getQuizForUnity error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// 5. UPDATE: Gunakan formatQuizResponse
const getActiveQuizForUnity = async (req, res) => {
    try {
        const quiz = await prisma.quiz.findFirst({
            where: { status: true },
            orderBy: { createdAt: 'desc' },
            include: { questions: { include: { answers: true, category: true } } }
        });

        if (!quiz) return res.status(404).json({ error: 'No active quiz found' });

        res.json(formatQuizResponse(quiz, req));
    } catch (error) {
        console.error('getActiveQuizForUnity error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Tetap sama seperti sebelumnya
const postAnswer = async (req, res) => {
    const { quizId, questionId, isCorrect } = req.body;

    try {
        if (quizId === undefined || questionId === undefined || isCorrect === undefined) {
            return res.status(400).json({ error: 'quizId, questionId, and isCorrect are required' });
        }

        const parsedQuizId = parseInt(quizId);
        const parsedQuestionId = parseInt(questionId);
        const parsedIsCorrect = isCorrect === true || isCorrect === 'true';

        if (isNaN(parsedQuizId) || parsedQuizId <= 0 || isNaN(parsedQuestionId) || parsedQuestionId <= 0) {
            return res.status(400).json({ error: 'Invalid quizId or questionId' });
        }

        await prisma.answerLog.create({
            data: {
                quizId: parsedQuizId,
                questionId: parsedQuestionId,
                isCorrect: parsedIsCorrect
            }
        });

        res.json({ success: true });
    } catch (error) {
        console.error('postAnswer error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = {
    getActiveQuizzes,
    getQuizForUnity,
    getActiveQuizForUnity,
    postAnswer
};
