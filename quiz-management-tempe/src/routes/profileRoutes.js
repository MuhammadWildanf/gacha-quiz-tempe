const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');

// Semua user yang sudah login boleh mengganti password-nya sendiri.
router.get('/password', protect, profileController.getPassword);
router.post('/password', protect, profileController.postPassword);

module.exports = router;
