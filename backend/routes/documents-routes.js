// import express module
const express = require("express");

// import Router module
const router = express.Router();
//import auth
const auth = require('../middleware/auth');

// import documents modele
const Documents = require('../models/documents');

// *******************  Business Logic: get all docs   ***************
router.get(("/"), auth, (req, res) => {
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
        .populate([{ path: 'coursesId' },
        { path: 'quoteId', populate: { path: 'coursesId' } },
        { path: 'requestQuoteCourse' },
        {
            path: 'requestQuoteId',
            populate: { path: 'requestQuoteCourse' }
        },
        { path: 'userId' },
        {
            path: 'quoteId',
            populate: {
                path: 'requestQuoteId',
                populate: { path: 'requestQuoteCourse' }
            }
        }, { path: 'quoteId', populate: { path: 'requestQuoteCourse' } }
        ]).then(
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
router.post(("/"), auth, (req, res) => {
    console.log("here into BL: addDoc", req.body);
    let docObj = new Documents(req.body);
    console.log("here object", docObj);
    // save object into DB
    docObj.save((err, doc) => {
        console.log("here error", err);
        console.log("here success", doc);
        if (doc) {
            // return response
            res.json({ msg: "doc added with success", docSaved: doc });
        } else {
            // return response
            res.json({ msg: "error" });
        }

    });
    docObj.populate({
        path: 'coursesId',
    })
        .execPopulate();
    console.log("quote new", docObj);
});

// *******************  Business Logic: transfert requestQuote to quote ***************
router.post('/transfer-to-quote', auth, async (req, res) => {
    try {
        const { requestQuoteIds, ht, tva, totalTTC } = req.body;

        // Cast en ObjectId
        const ids = requestQuoteIds.map(id => new mongoose.Types.ObjectId(id));

        // Récupérer les demandes correspondantes
        const requestQuotes = await Documents.find({ _id: { $in: ids }, type: 'requestQuote' })
            .populate([{ path: 'requestQuoteCourse' }, { path: 'requestQuoteId' }]);

        if (!requestQuotes || requestQuotes.length === 0) {
            return res.json({ msg: 'Aucune demande trouvée' });
        }

        // Créer le devis
        const newQuote = await Documents.create({
            type: 'quote',
            status: 'en_attente',
            firstName: requestQuotes[0].firstName,
            lastName: requestQuotes[0].lastName,
            email: requestQuotes[0].email,
            tel: requestQuotes[0].tel,
            requestQuoteId: ids,
            requestQuoteCourse: requestQuotes.flatMap(rq => rq.requestQuoteCourse),
            ht: Number(ht),
            tva: Number(tva),
            totalTTC: Number(totalTTC),
            numeroDevis: `DEV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
        });

        // Mettre à jour les requestQuotes liées
        const updateResult = await Documents.updateMany(
            { _id: { $in: ids }, type: 'requestQuote' },
            { $set: { status: 'traite', convertedToQuoteId: newQuote._id } }
        );

        console.log("Résultat update:", updateResult);

        // Recharger les statuts mis à jour
        const updatedRequests = await Documents.find({ _id: { $in: ids } });

        const updatedStatuses = updatedRequests.map(rq => ({
            _id: rq._id,
            status: rq.status,
            convertedToQuoteId: rq.convertedToQuoteId
        }));

        res.json({
            msg: 'Transfert en devis groupé réussi',
            quote: newQuote,
            statuses: updatedStatuses
        });

    } catch (err) {
        console.error("Erreur transfert devis:", err);
        res.status(500).json({ msg: "Erreur serveur" });
    }
});

// *******************  Business Logic: transfert Quote to invoice ***************
router.post('/:id/transfer-to-invoice', auth, async (req, res) => {
    console.log("here quote pour la transfr en invoice", req.params);


    let quote = await Documents.findById(req.params.id).populate([{ path: 'quoteId' }, {
        path: 'requestQuoteId',
        populate: { path: 'requestQuoteCourse' }
    }, { path: 'requestQuoteCourse' }]);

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
        totalTTC: quote.totalTTC,
        coursesId: quote.coursesId

    };

    let newInvoice = new Documents(InvoicePayload);
    await newInvoice.save();
    await newInvoice.populate([{
        path: 'quoteId',
        populate: { path: 'requestQuoteId', populate: { path: 'requestQuoteCourse' } }
    }])
        .execPopulate();
    console.log("invoice new", newInvoice);


    // Mettre à jour la quote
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
router.get(("/:id"), auth, (req, res) => {
    console.log("here into BL: get doc by id");
    Documents.findById(req.params.id).populate([{ path: 'coursesId' }, {
        path: 'requestQuoteId',
        populate: { path: 'requestQuoteCourse' }
    }, { path: 'requestQuoteCourse' }])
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
router.delete(("/:id"), auth, (req, res) => {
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
router.put('/', auth, async (req, res) => {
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
            doc.sentAt = new Date();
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

//recupere pdf de BE
router.get('/:numero/pdf', (req, res) => {
    let numero = req.params.numero;

    Documents.findOne({ $or: [{ numeroDevis: numero }, { numeroFacture: numero }] })
        .then((data) => {
            if (!data) return res.send("Document non trouvé");

            // Vérifier le type du document
            let fileName = '';
            if (data.type === 'quote') {
                fileName = `devis-${data.numeroDevis}.pdf`;
            } else if (data.type === 'invoice') {
                fileName = `facture-${data.numeroFacture}.pdf`;
            }

            const filePath = path.join(__dirname, 'generated', fileName);
            res.sendFile(filePath, (err) => {
                if (err) {
                    res.status(500).send("Fichier PDF introuvable");
                }
            });
        })
        .catch(err => {
            res.status(500).send(err.message);
        });
});



module.exports = router;