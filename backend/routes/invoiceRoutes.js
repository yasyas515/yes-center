const express = require('express');
const router = express.Router();
const invoiceCtrl = require('../controllers/invoiceCtrl');
// const { authMiddleware, permit } = require('../middlewares/authMiddleware');

// Route pour envoyer une facture par mail (PDF)
router.post('/:id/send', invoiceCtrl.sendInvoice);

module.exports = router;
