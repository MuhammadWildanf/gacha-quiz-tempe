const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const { recordAudit } = require('../services/audit');

const MIN_PASSWORD_LENGTH = 6;

// GET /admin/password
const getPassword = (req, res) => {
    res.render('profile/password', {
        error: null,
        success: req.query.success === '1',
        path: 'profile'
    });
};

// POST /admin/password
const postPassword = async (req, res) => {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');
    const confirmPassword = String(req.body.confirmPassword || '');

    const renderError = (message) => res.status(400).render('profile/password', {
        error: message,
        success: false,
        path: 'profile'
    });

    if (!currentPassword || !newPassword || !confirmPassword) {
        return renderError('Semua kolom wajib diisi.');
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
        return renderError(`Password baru minimal ${MIN_PASSWORD_LENGTH} karakter.`);
    }
    if (newPassword !== confirmPassword) {
        return renderError('Konfirmasi password baru tidak cocok.');
    }
    if (newPassword === currentPassword) {
        return renderError('Password baru harus berbeda dari password saat ini.');
    }

    try {
        const user = await prisma.user.findUnique({ where: { id: req.user.id } });
        if (!user || !user.isActive) {
            res.clearCookie('token');
            return res.redirect('/auth/login');
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return renderError('Password saat ini salah.');
        }

        const password = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({ where: { id: user.id }, data: { password } });

        await recordAudit({
            actor: req.user,
            action: 'PASSWORD_CHANGE',
            target: user.username,
            detail: { self: true }
        });

        res.redirect('/admin/password?success=1');
    } catch (error) {
        console.error('postPassword error:', error.message);
        renderError('Gagal mengganti password. Coba lagi.');
    }
};

module.exports = { getPassword, postPassword };
