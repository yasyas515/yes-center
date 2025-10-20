const nodemailer = require('nodemailer');
const dotenv = require ('dotenv');

dotenv.config(); // s'assurer de charger le .env

// Création du transporteur SMTP
const transporter = nodemailer.createTransport({
    host: 'sandbox.smtp.mailtrap.io', // ou smtp.gmail.com
    port: 2525,
    secure: false,
    auth: {
        user: "419adf71c5982b",
        pass: "98d1a1c937a121",
    },
});

// Fonction pour envoyer un document par mail
async function sendDocumentEmail(to, pdfPath, docId, docType = 'facture') {

    await transporter.sendMail({
        from: '"YesCenter" <contact@yescenter.com>',
        to,
        subject: `Votre ${docType} #${docId}`,
        text: `Bonjour,\n\nVeuillez trouver ci-joint votre ${docType} #${docId}.\n\nCordialement.`,
        attachments: [
            {
                filename: `${docType}-${docId}.pdf`,
                path: pdfPath,
                contentType: 'application/pdf',
            },
        ],
    });
}

module.exports = {
    sendDocumentEmail
};
