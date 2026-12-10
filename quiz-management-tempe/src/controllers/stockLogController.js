const { paginate, parsePage } = require('../helpers/pagination');
const prisma = require('../config/database');

// Kolom yang boleh dipakai untuk mengurutkan tabel.
const SORTABLE = {
    createdAt: 'createdAt',
    machineId: 'machineId',
    username: 'username',
    action: 'action',
    oldValue: 'oldValue',
    newValue: 'newValue'
};

function parseDate(value, endOfDay) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return null;
    const date = new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00'}`);
    return isNaN(date) ? null : date;
}

function buildWhere(query) {
    const machineId = String(query.machineId || '').trim();
    const username = String(query.username || '').trim();
    const q = String(query.q || '').trim();
    const from = parseDate(query.from, false);
    const to = parseDate(query.to, true);

    const where = {};
    if (machineId) where.machineId = machineId;
    if (username) where.username = username;

    if (from || to) {
        where.createdAt = {};
        if (from) where.createdAt.gte = from;
        if (to) where.createdAt.lte = to;
    }

    if (q) {
        where.OR = [
            { machineId: { contains: q } },
            { username: { contains: q } },
            { action: { contains: q } }
        ];
    }

    return { where, machineId, username, q, from: query.from || '', to: query.to || '' };
}

const getStockLogs = async (req, res) => {
    const { page, limit } = parsePage(req);
    const offset = (page - 1) * limit;

    const { where, machineId, username, q, from, to } = buildWhere(req.query);

    const sort = SORTABLE[req.query.sort] ? req.query.sort : 'createdAt';
    const order = req.query.order === 'asc' ? 'asc' : 'desc';

    try {
        const [logs, total, machineRows, userRows] = await Promise.all([
            prisma.stockLog.findMany({
                where,
                orderBy: { [SORTABLE[sort]]: order },
                skip: offset,
                take: limit,
                include: { user: true }
            }),
            prisma.stockLog.count({ where }),
            prisma.stockLog.findMany({
                distinct: ['machineId'],
                select: { machineId: true },
                orderBy: { machineId: 'asc' }
            }),
            prisma.stockLog.findMany({
                distinct: ['username'],
                select: { username: true },
                orderBy: { username: 'asc' }
            })
        ]);

        const meta = paginate(total, page, limit);

        res.render('stock-logs/index', {
            logs,
            machines: machineRows.map(row => row.machineId),
            users: userRows.map(row => row.username),
            filters: { machineId, username, q, from, to },
            sort,
            order,
            meta,
            path: 'stock-logs'
        });
    } catch (error) {
        console.error('getStockLogs error:', error.message);
        res.status(500).send('Internal Server Error');
    }
};

const postStockLog = async (req, res) => {
    const machineId = String(req.body.machineId || '').trim();
    const action = String(req.body.action || '').trim();
    const oldValue = req.body.oldValue === undefined || req.body.oldValue === null ? null : Number(req.body.oldValue);
    const newValue = Number(req.body.newValue);

    if (!machineId || machineId.length > 50) {
        return res.status(400).json({ success: false, message: 'machineId tidak valid.' });
    }
    if (!['MANUAL_SET', 'MANUAL_REFILL'].includes(action)) {
        return res.status(400).json({ success: false, message: 'action tidak valid.' });
    }
    if (!Number.isInteger(newValue) || newValue < 0) {
        return res.status(400).json({ success: false, message: 'newValue harus bilangan bulat >= 0.' });
    }
    if (oldValue !== null && (!Number.isInteger(oldValue) || oldValue < 0)) {
        return res.status(400).json({ success: false, message: 'oldValue harus bilangan bulat >= 0.' });
    }

    try {
        const log = await prisma.stockLog.create({
            data: {
                machineId,
                userId: req.user.id,
                username: req.user.username,
                action,
                oldValue,
                newValue
            }
        });
        res.status(201).json({ success: true, id: log.id });
    } catch (error) {
        console.error('postStockLog error:', error.message);
        res.status(500).json({ success: false, message: 'Server gagal menyimpan log stok.' });
    }
};

module.exports = { postStockLog, getStockLogs };
