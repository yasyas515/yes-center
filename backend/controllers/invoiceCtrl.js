const Documents = require('../models/documents');
const { generateStyledDocumentPDF } = require('../services/pdfService');
const { sendDocumentEmail } = require('../services/emailService');
const path = require('path');

// Fonction utilitaire pour convertir en nombre sûr
function safeNumber(value) {
    const n = parseFloat(value);
    return isNaN(n) ? 0 : n;
}

// Fonction pour construire les données facture
function buildInvoiceData(invoice, items, subtotal, taxRate, tax, total) {
    return {
        type: 'invoice',
        number: invoice.numeroFacture,
        date: invoice.createdAt,
        status: invoice.status,
        clientName: `${invoice.firstName} ${invoice.lastName}`,
        clientEmail: invoice.email,
        clientPhone: invoice.tel,
        items,
        subtotal: subtotal.toFixed(2),
        taxRate: taxRate !== null && taxRate !== undefined ? taxRate.toFixed(2) : '',
        tax: tax.toFixed(2),
        total: total.toFixed(2),
        companyName: 'YesCenter',
        companyAddress: '123 Rue Des Jasmins',
        companyEmail: 'contact@yescenter.com',
        companyPhone: '01 23 45 67 89',
        notes: 'Merci pour votre achat.',
        legal: 'TVA FR123456789',
        companyLogoPath: './assets/logo.png',
    };
}

// générer le PDF et l'envoyer par email
async function exportAndSendInvoice(invoice, invoiceData) {
    const generatedDir = path.join(__dirname, '..', 'generated');
    const pdfFileName = `facture-${invoice.numeroFacture}.pdf`;
    const pdfPath = path.join(generatedDir, pdfFileName);

    await generateStyledDocumentPDF(invoiceData, pdfFileName);
    await sendDocumentEmail(invoice.email, pdfPath, invoice.numeroFacture, 'facture');

    invoice.status = 'envoyee';
    await invoice.save();
}

// Contrôleur principal d'envoi de facture
exports.sendInvoice = async (req, res) => {
    try {
        const invoice = await Documents.findById(req.params.id).populate('coursesId');

        if (!invoice || invoice.type !== 'invoice') {
            return res.json({ message: 'Facture introuvable' });
        }

        // Cas 1 : Facture issue d’un devis manuel
        if (invoice.coursesId && invoice.coursesId.length > 0) {
            let subtotal = 0;
            const items = invoice.coursesId.map(course => {
                const htNumber = safeNumber(course.ht);
                subtotal += htNumber;
                return {
                    description: `Formation: ${course.name} - ${course.duree || ''}`,
                    quantity: 1,
                    unitPrice: htNumber.toFixed(2),
                    total: (htNumber + (safeNumber(course.tva) * htNumber / 100)).toFixed(2),
                };
            });

            const taxRate = 20; // taux global si rien n’est défini
            const tax = (invoice.tva !== null && invoice.tva !== undefined)
                ? safeNumber(invoice.tva)
                : +(subtotal * taxRate / 100).toFixed(2);

            const total = safeNumber(invoice.totalTTC) || +(subtotal + tax).toFixed(2);

            const invoiceData = buildInvoiceData(invoice, items, subtotal, taxRate, tax, total);

            await exportAndSendInvoice(invoice, invoiceData);
            return res.json({ message: 'Facture envoyée avec succès' });
        }

        // Cas 2 : Facture issue d’un devis automatique (requestQuote)
        await handleAutoInvoice(invoice, res);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur lors de l'envoi de la facture" });
    }
};

// Gérer les factures issues de devis automatiques (requestQuote)
async function handleAutoInvoice(invoice, res) {
    // Recharger avec tous les populate 
    invoice = await Documents.findById(invoice._id)
        .populate({
            path: 'quoteId',
            populate: {
                path: 'requestQuoteId',
                populate: { path: 'requestQuoteCourse' }
            }
        });

    if (!invoice?.quoteId?.length) {
        return res.status(400).json({ message: 'Aucun devis trouvé pour cette facture' });
    }

    let items = [];
    let totalHT = 0;
    let totalTVA = 0;
    let totalTTC = 0;

    invoice.quoteId.forEach(quote => {
        quote.requestQuoteId.forEach(requestQuote => {
            requestQuote.requestQuoteCourse.forEach(course => {
                const courseName = course.name || 'Formation';
                const courseDuration = course.duree || '';
                const description = `${courseName} - ${courseDuration}`;

                const htNumber = safeNumber(course.ht);
                let taxRatePercent = 20;

                if (course.tva !== undefined && course.tva !== null) {
                    taxRatePercent = safeNumber(course.tva);
                } else if (invoice.tva !== undefined && invoice.tva !== null) {
                    taxRatePercent = safeNumber(invoice.tva);
                }

                const tvaValue = +(htNumber * taxRatePercent / 100).toFixed(2);
                const totalNumber = htNumber + tvaValue;

                items.push({
                    description,
                    quantity: 1,
                    unitPrice: htNumber.toFixed(2),
                    total: totalNumber.toFixed(2),
                });

                totalHT += htNumber;
                totalTVA += tvaValue;
                totalTTC += totalNumber;
            });
        });
    });

    if (!items.length) {
        return res.status(400).json({ message: 'Aucune formation trouvée pour ce devis automatique' });
    }

    // taux moyen global (optionnel, juste pour pied de page)
    const avgTaxRate = totalHT > 0 ? (totalTVA / totalHT) * 100 : 0;

    const invoiceData = buildInvoiceData(
        invoice,
        items,
        totalHT,
        avgTaxRate,
        totalTVA,
        totalTTC
    );

    await exportAndSendInvoice(invoice, invoiceData);
    return res.json({ message: 'Facture envoyée avec succès' });
}
