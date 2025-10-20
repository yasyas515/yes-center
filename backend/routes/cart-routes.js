// import express module
const express = require("express");

// import Router module
const router = express.Router();

// import documents modele
const Cart = require("../models/cart");


//business logic cart
//Créer ou mettre à jour le panier
router.post('/', (req, res) => {
    const { userId, items } = req.body;
    const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let cart = Cart.findOne({ userId });
    if (cart) {
        cart.items = items;
        cart.totalPrice = totalPrice;
        cart.updatedAt = new Date();
    } else {
        cart = new Cart({ userId, items, totalPrice });
    }

    cart.save();
    res.json(cart);
});

// Récupérer le panier d’un utilisateur
router.get('/:userId', (req, res) => {
    const cart = Cart.findOne({ userId: req.params.userId });
    res.json(cart || { items: [], totalPrice: 0 });
});

// Supprimer un item du panier
router.delete('/:userId/item/:itemId', (req, res) => {
    const cart = Cart.findOne({ userId: req.params.userId });
    if (!cart) return res.json({ message: 'Panier non trouvé' });

    cart.items = cart.items.filter(item => item.productId.toString() !== req.params.itemId);
    cart.totalPrice = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cart.save();
    res.json(cart);
});

// Vider le panier
// app.delete('/:userId', (req, res) => {
//     Cart.findOneAndDelete({ userId: req.params.userId });
//     res.json({ message: 'Panier vidé' });
// });





module.exports = router;