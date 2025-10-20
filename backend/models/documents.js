const mongoose = require("mongoose");


const documentsSchema = mongoose.Schema({

    type: { type: String, enum: ['quote', 'invoice', 'requestQuote'], required: true },

    // *** Données communes aux deux ***
    firstName: String,
    lastName: String,
    email: String,
    entreprise: String,
    adresse: String,
    tel: String,
    ht: Number,
    tva: Number,
    prixTTC: Number, //montant total d'une facture issue de devis automatique : un seul course
    totalTTC: Number, //montant total d'une facture de plusieurs courses

    //  devis 
    numeroDevis: String,
    validite: String,

    // facture
    numeroFacture: String,
    quoteId: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Documents' }], //id de devis accepter transformé en facture
    items:[], //data de panier
    status: {
        type: String,
        enum: ['en_attente', 'accepte', 'refuse', 'envoyee', 'paye', 'traite', 'transforme_en_facture', 'retard'],
        default: 'en_attente'
    },

    userId: { //client qui passe la commande (quote ou invoice)
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    coursesId: [{ //id course dans devis manuel envoye par agent
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course"
    }],
    requestQuoteCourse: [{ //id de course en demande devis envoye par le client
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course"
    }],
    requestQuoteId: [{ //id sur devis  : ce devis est issue de demande devis _id:requestQuoteId
        type: mongoose.Schema.Types.ObjectId,
        ref: "Documents"
    }],
    convertedToQuoteId: [{ //id sur demande devis: cette demande devis est transformé en devis: _id:convertedToQuoteId
        type: mongoose.Schema.Types.ObjectId,
        ref: "Documents"
    }],
    convertedToInvoiceId: [{ //id sur devis: cette devis est transformé en facture: _id:convertedToQuoteId
        type: mongoose.Schema.Types.ObjectId,
        ref: "Documents"
    }],

},
    { timestamps: true }//ajoute createdAt et updatedAt auto à tous les documents
);

const documents = mongoose.model("Documents", documentsSchema);

module.exports = documents;