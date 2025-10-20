// congig dotenv pour parametrer mailtrap
require('dotenv').config();

// import express
const express = require("express");
// import cors
const cors = require("cors");

//2: creates an express application: elle va traiter les reqs
const app = express();
app.use(
    cors({
        origin: "http://localhost:4200",
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: false,
    })
);
app.use(cors());
// Parser JSON
app.use(express.json());

// Gérer les requêtes OPTIONS
app.options("*", cors());

// import bodyparser
const bodyParser = require("body-parser");
// import mongoose
const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost:27017/courseDB");
// "mongodb://127.0.0.1:27017/sportDB"

const path = require('path');
const invoiceRoutes = require('./routes/invoiceRoutes');
app.use('/api/documents', invoiceRoutes);


//3: config de l'application
// return JSON responses
app.use(bodyParser.json());
// get objects from requests
app.use(bodyParser.urlencoded({ extended: true }));
// Routes API
app.use('/api/documents', invoiceRoutes);
// Ajouter cette ligne pour servir le dossier des PDF générés
app.use('/generated', express.static(path.join(__dirname, 'generated')));

// Security configuration
//la fct predefinie use a un seul param : arrow function
// app.use((req, res, next) => {
//     res.setHeader("Access-Control-Allow-Origin", "*");
//     res.setHeader(
//         "Access-Control-Allow-Headers",
//         "Origin, Accept, Content-Type, X-Requested-with, Authorization"
//     );
//     res.setHeader(
//         "Access-Control-Allow-Methods",
//         "GET, POST, DELETE, OPTIONS, PATCH, PUT"
//     );
//     next();
// });

//Models importation

const Course = require("./models/course")
const User = require("./models/user");
const Documents = require("./models/documents");


// *******************  Business Logic: get all courses   ***************
app.get(("/api/courses"), (req, res) => {
    console.log("here into BL: all courses");
    Course.find().then(
        (data) => {
            console.log("here courses fromDB", data);
            res.json({ courses: data });
        }
    );

});

// *******************  Business Logic: addcourse   ***************
app.post(("/api/courses"), (req, res) => {
    console.log("here into BL: addcourse", req.body);
    let courseObj = new Course(req.body);
    console.log("here object", courseObj);
    // save object into DB
    courseObj.save((err, doc) => {
        console.log("here error", err);
        console.log("here success", doc);
        if (doc) {
            // return response
            res.json({ msg: "course added with success" });
        } else {
            // return response
            res.json({ msg: "error in saving course" });
        }

    });
});

// *******************  Business Logic: get course by id   ***************
app.get(("/api/courses/:id"), (req, res) => {
    console.log("here into BL: get course by id");
    Course.findById(req.params.id).then(
        (data) => {
            console.log("here response from DB", data);
            if (data) {
                res.json({ courseObj: data })
            } else {
                res.json({ msg: "not course exist !" })
            }
        }
    );


});

// *******************  Business Logic: delete course by id   ***************
app.delete(("/api/courses/:id"), (req, res) => {
    console.log("here into BL: delete course");
    Course.deleteOne({ _id: req.params.id }).then(
        (data) => {
            console.log("here response from DB", data);
            if (data.deletedCount == 1) {
                res.json({ msg: "course deleted with success" })
            } else {
                res.json({ msg: "course not deleted, Try again !" })
            }
        }
    );
});

// *******************  Business Logic: edit course   ***************
app.put(("/api/courses"), (req, res) => {
    console.log("here into BL: edit course", req.body);
    Course.updateOne({ _id: req.body.id }, req.body).then(
        (data) => {
            console.log("here response from DB", data);
            if (data.nModified == 1) {
                res.json({ msg: "course edited with success" })
            } else {
                res.json({ msg: "course not edited, Try again !" })
            }
        }
    );
});

// *******************  Business Logic: get all docs   ***************
app.get(("/api/documents"), (req, res) => {
    console.log("here into BL: all docs");
    let type = req.query.type;
    let filter = {};
    if (type === "quote") {
        filter = { type: "quote" };
    } else if (type === "invoice") {
        filter = { type: "invoice" };
    } else if (type === "requestQuote") {
        filter = { type: "requestQuote" };
    }

    Documents.find(filter)
        .populate('coursesId')
        .populate('requestQuoteCourse')
        .populate({ path: 'requestQuoteId', populate: { path: 'requestQuoteCourse' } })
        .populate('userId')
        .populate({ path: 'quoteId', populate: { path: 'requestQuoteId', populate: { path: 'requestQuoteCourse' } } })
        .then(
            (dataDocs) => {
                console.log("here docs selon type", dataDocs);
                if (dataDocs.length > 0) {
                    res.json({ docs: dataDocs });

                } else {
                    res.json({ msg: "no docs" });
                }
            }
        );
});

// *******************  Business Logic: addDoc: invoice ou quote ou requestquote   ***************
app.post(("/api/documents"), (req, res) => {
    console.log("here into BL: addDoc", req.body);
    let docObj = new Documents(req.body);
    console.log("here object", docObj);
    // save object into DB
    docObj.save((err, doc) => {
        console.log("here error", err);
        console.log("here success", doc);
        if (doc) {
            // return response
            res.json({ msg: "doc added with success" });
        } else {
            // return response
            res.json({ msg: "error" });
        }

    });
});

// *******************  Business Logic: transfert requestQuote to quote ***************
app.post('/api/documents/:id/transfer-to-quote', async (req, res) => {
    console.log("here request quote pour la transfr en devis", req.params);


    let requestQuote = await Documents.findById(req.params.id).populate('requestQuoteCourse');

    if (!requestQuote || requestQuote.type !== 'requestQuote') {
        return res.json({ msg: 'Demande de devis introuvable' });
    }

    console.log("here requestquote", requestQuote);

    // Construire le nv quote à partir de requestQuote
    let quotePayload = {
        firstName: requestQuote.firstName,
        lastName: requestQuote.lastName,
        email: requestQuote.email,
        tel: requestQuote.tel,
        requestQuoteId: requestQuote._id,
        type: 'quote',
        status: 'en_attente',
        numeroDevis: `DEV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        ht: requestQuote.requestQuoteCourse.ht,
        tva: requestQuote.requestQuoteCourse.tva,
        prixTTC: requestQuote.requestQuoteCourse.prixTTC,
    };

    let newQuote = new Documents(quotePayload);
    await newQuote.save();

    // Mettre à jour la requestQuote
    requestQuote.status = 'traite';
    requestQuote.convertedToQuoteId = newQuote._id;
    await requestQuote.save();

    res.json({
        msg: 'Transfert en devis réussi',
        requestQuote,
        quote: newQuote
    });
}
);
// *******************  Business Logic: transfert Quote to invoice ***************
app.post('/api/documents/:id/transfer-to-invoice', async (req, res) => {
    console.log("here quote pour la transfr en invoice", req.params);


    let quote = await Documents.findById(req.params.id);

    console.log("here quote", quote);

    if (!quote || quote.type !== 'quote') {
        return res.json({ msg: 'devis introuvable' });
    }

    console.log("here quote", quote);

    // Construire le nv invoice à partir de Quote
    let InvoicePayload = {
        firstName: quote.firstName,
        lastName: quote.lastName,
        email: quote.email,
        tel: quote.tel,
        quoteId: quote._id,
        type: 'invoice',
        status: 'envoyee',
        numeroFacture: `FAC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        ht: quote.ht,
        tva: quote.tva,
        prixTTC: quote.prixTTC,
    };

    let newInvoice = new Documents(InvoicePayload);
    await newInvoice.save();

    // Mettre à jour la requestQuote
    quote.status = 'transforme_en_facture';
    quote.convertedToInvoiceId = newInvoice._id;
    await quote.save();
    console.log("here quote with new status:", quote);

    res.json({
        msg: 'Transfert en devis réussi',
        quote,
        invoice: newInvoice
    });
}
);

// *******************  Business Logic: get doc by id   ***************
app.get(("/api/documents/:id"), (req, res) => {
    console.log("here into BL: get doc by id");
    Documents.findById(req.params.id).populate({ path: 'requestQuoteId', populate: { path: 'requestQuoteCourse' } })
        .then(
            (docc) => {
                console.log("here response from DB", docc);
                if (docc) {
                    res.json({ docObj: docc })
                } else {
                    res.json({ msg: "no doc exist !" })
                }
            }
        );
});

// *******************  Business Logic: delete doc by Id   ***************
app.delete(("/api/documents/:id"), (req, res) => {
    console.log("here into BL: delete doc by id");
    Documents.deleteOne({ _id: req.params.id }).then(
        (docc) => {
            console.log("here response from DB", docc);
            if (docc.deletedCount == 1) {
                res.json({ msg: "doc deleted with success" })
            } else {
                res.json({ msg: "doc not deleted, Try again !" })
            }
        }
    );
});

// *******************  Business Logic: edit doc by id   ***************
app.put('/api/documents', async (req, res) => {
    try {
        const { _id, ...updates } = req.body;
        if (!_id) return res.json({ msg: 'ID manquant dans le corps' });

        const doc = await Documents.findById(_id);
        if (!doc) return res.json({ msg: 'Document introuvable' });

        // Cas spécial : envoi du quote
        if (doc.type === 'quote' && updates.status === 'envoyee' && doc.status === 'en_attente') {
            // Appliquer les changements du formulaire (validité, remise, etc.)
            Object.assign(doc, updates);
            // Logique métier additionnelle pour l'envoi
            doc.status = 'envoyee';
            doc.sentAt = new Date(); // optionnel : trace
        } else {
            // Cas général : on applique simplement les updates
            Object.assign(doc, updates);
        }
        await doc.save();
        res.json({ msg: 'mis à jour avec succès', doc });
    } catch (err) {
        console.error('Erreur edit doc:', err);
        res.json({ msg: 'Erreur serveur', error: err.message });
    }
});

// *******************  Business Logic: get all users   ***************
app.get(("/api/users"), (req, res) => {
    console.log("here into BL: all users");
    User.find().then(
        (users) => {
            console.log("here users from DB", users);
            res.json({ users: users });
        }
    );
});

// *******************  Business Logic: signup   ***************
app.post(("/api/users"), (req, res) => {
    console.log("here into business logic: signup", req.body);
    //get userdata from req
    User.findOne({ email: req.body.email }).then(
        (foundUser) => {
            console.log("here founduser from DB", foundUser);
            if (foundUser) {
                res.json({ msg: "user already exist" });
            } else {
                let userObj = new User(req.body);
                userObj.save(
                    (err, doc) => {
                        console.log("here failure", err);
                        console.log("here success", doc);
                        if (doc) {
                            res.json({ msg: "user saved with success" });
                        } else {
                            res.json({ msg: "error in saving user" });
                        }
                    }
                )
            }

        }
    );



});
// *******************  Business Logic: login   ***************
app.post(("/api/users/login"), (req, res) => {
    console.log("here into BL: login", req.body);
    User.findOne({ email: req.body.email }).then(

    );


});

// *******************  Business Logic: get user by id   ***************
app.get(("/api/users/:id"), (req, res) => {
    console.log("here into BL: get user by id");
    User.findById(req.params.id).then(
        (user) => {
            console.log("here response from DB", userObj);
            if (doc) {
                res.json({ userObj: user })
            } else {
                res.json({ msg: "no user exist !" })
            }
        }
    );
});

// *******************  Business Logic: delete user by Id   ***************
app.delete(("/api/users/:id"), (req, res) => {
    console.log("here into BL: delete user");
    User.deleteOne({ _id: req.params.id }).then(
        (user) => {
            console.log("here response from DB", user);
            if (user.deletedCount == 1) {
                res.json({ msg: "user deleted with success" })
            } else {
                res.json({ msg: "user not deleted, Try again !" })
            }
        }
    );
});

// *******************  Business Logic: edit user   ***************
app.put(("/api/users"), (req, res) => {
    console.log("here into BL: edit user");
    User.updateOne({ _id: req.body.id }, req.body).then(
        (user) => {
            console.log("here response from DB", user);
            if (user.nModified == 1) {
                res.json({ msg: "course edited with success" })
            } else {
                res.json({ msg: "course not edited, Try again !" })
            }
        }
    );
});








//5: make app importable
module.exports = app;
