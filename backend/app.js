// config dotenv pour parametrer mailtrap
require('dotenv').config();
// import express
const express = require("express");
// import cors
const cors = require("cors"); //cross origin ressources sharing
//2: creates an express application: elle va traiter les reqs
const app = express();
// CORS configuration (Security configuration)
app.use(
    cors({
        origin: "http://localhost:4200",
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: false,
    })
);
app.use(cors());
// Gérer les requêtes OPTIONS
app.options("*", cors());

// import bodyparser
const bodyParser = require("body-parser");
// import mongoose
const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost:27017/courseDB");
// "mongodb://127.0.0.1:27017/sportDB"
// import bcrypt
const bcrypt = require("bcrypt")
// import jwt
const jwt = require("jsonwebtoken");
// import express session module
const session = require("express-session");
// import multer
const multer = require('multer');

// import invoiceRoutes
const path = require('path');

//3: config de l'application
// return JSON responses
app.use(bodyParser.json());
// get objects from requests
app.use(bodyParser.urlencoded({ extended: true }));

// pour servir le dossier des PDF générés
app.use('/generated', express.static(path.join(__dirname, 'backend', 'generated')));

//import auth
const auth = require('./middleware/auth');

// session configuration
const secretKey = 'croco@2025/sessionfev';
app.use(session({
    secret: secretKey,
}));

// myShortcut===backend/images
//path: gerer les chemins des fichiers et des dossiers ds le serveur express: le pointage
app.use('/myShortcut', express.static(path.join('backend/images')))
// definir les types de media acceptés 
const MIME_TYPE = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg'
}
const storageConfig = multer.diskStorage({
    // destination
    destination: (req, file, cb) => {
        const isValid = MIME_TYPE[file.mimetype];//file: fichier recup du req, mimetype: attribut du fichier
        if (isValid) {
            cb(null, 'backend/images')
        }
    },
    filename: (req, file, cb) => {
        const name = file.originalname.toLowerCase().split(' ').join('-');
        const extension = MIME_TYPE[file.mimetype];
        const imgName = name + '-' + Date.now() + '-yescenter-' + '.' +
            extension;
        cb(null, imgName);
    }
});

// import routes
const invoiceRoutes = require('./routes/invoiceRoutes');
const quoteRoutes = require('./routes/quoteRoutes');
const coursesRoutes = require('./routes/courses-routes');
const documentsRoutes = require('./routes/documents-routes');
const usersRoutes = require('./routes/users-routes');
const cartRoutes = require('./routes/cart-routes');




// *******************  Business Logic: Statistiques
//mapDocsToStats convertit l’aggregation en tableaux prêts pour Chart.js.
function mapDocsToStats(docsAgg) {
    const requestQuotes = { traite: Array(12).fill(0), en_attente: Array(12).fill(0) };
    const devis = { accepte: Array(12).fill(0), refuse: Array(12).fill(0), envoyee: Array(12).fill(0), transforme_en_facture: Array(12).fill(0) };
    const factures = { paye: Array(12).fill(0), envoyee: Array(12).fill(0) };
    const ca = Array(12).fill(0);

    docsAgg.forEach(doc => {
        const monthIdx = doc._id.month - 1;
        const { type, status, count, total } = doc._id.type === 'invoice' ? doc : doc._id; // sécurité

        if (doc._id.type === 'requestQuote') {
            if (doc._id.status === 'traite') requestQuotes.traite[monthIdx] += doc.count;
            if (doc._id.status === 'en_attente') requestQuotes.en_attente[monthIdx] += doc.count;
        }

        if (doc._id.type === 'quote') {
            if (doc._id.status === 'accepte') devis.accepte[monthIdx] += doc.count;
            if (doc._id.status === 'refuse') devis.refuse[monthIdx] += doc.count;
            if (doc._id.status === 'envoyee') devis.envoyee[monthIdx] += doc.count;
            if (doc._id.status === 'transforme_en_facture') devis.transforme_en_facture[monthIdx] += doc.count;
        }

        if (doc._id.type === 'invoice') {
            if (doc._id.status === 'paye') factures.paye[monthIdx] += doc.count;
            if (doc._id.status === 'envoyee') factures.envoyee[monthIdx] += doc.count;
            ca[monthIdx] += doc.total || 0;
        }
    });
    console.log("here stats", requestQuotes, devis, factures, ca);

    return { requestQuotes, devis, factures, ca };
}

// Business logic stats
app.get('/api/stats', async (req, res) => {
    const year = parseInt(req.query.year || new Date().getFullYear());

    try {
        const docsAgg = await Documents.aggregate([
            {
                $match: {
                    createdAt: { $gte: new Date(`${year}-01-01`), $lt: new Date(`${year + 1}-01-01`) }
                }
            },
            {
                $project: {
                    month: { $month: '$createdAt' },
                    type: 1,
                    status: 1,
                    amount: {
                        $cond: [
                            { $eq: ['$type', 'invoice'] },
                            { $ifNull: ['$prixTTC', '$totalTTC'] },
                            0
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: { month: '$month', type: '$type', status: '$status' },
                    count: { $sum: 1 },
                    total: { $sum: '$amount' }
                }
            }
        ]);

        let stats = mapDocsToStats(docsAgg);

        res.json({
            labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
            requestQuotes: stats.requestQuotes,
            devis: stats.devis,
            factures: stats.factures,
            ca: stats.ca
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message, stack: err.stack });
    }
});




// export 
app.use("/api/courses", coursesRoutes);
app.use("/api/documents", documentsRoutes);
app.use('/api/documents', invoiceRoutes);
app.use('/api/documents', quoteRoutes);
app.use('/api/users', usersRoutes);
app.use('/cart', cartRoutes);

//5: make app importable
module.exports = app;
