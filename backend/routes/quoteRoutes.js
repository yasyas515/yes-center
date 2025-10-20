const express = require('express');
const router = express.Router();
const quoteCtrl = require('../controllers/quoteCtrl');
// const { authMiddleware, permit } = require('../middlewares/authMiddleware');

// Route pour envoyer une facture par mail (PDF)
router.post('/:id/sendQuote', quoteCtrl.sendQuote);

module.exports = router;
