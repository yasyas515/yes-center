const Documents = require('../models/documents');
const { generateStyledDocumentPDF } = require('../services/pdfService');
const { sendDocumentEmail } = require('../services/emailService');
const path = require('path');

exports.sendQuote = async (req, res) => {
    try {
        const quote = await Documents.findById(req.params.id)
            .populate([
                { path: 'coursesId' },
                {
                    path: 'requestQuoteId',
                    populate: { path: 'requestQuoteCourse' }
                }
            ]);

        if (!quote || quote.type !== 'quote') {
            return res.json({ message: 'Devis introuvable' });
        }

        let items = [];
        let subtotal = 0;
        let totalTVA = 0;

        if (quote.coursesId && quote.coursesId.length > 0) {
            // === Devis manuel ===
            items = quote.coursesId.map(course => {
                const ht = Number(course.ht) || 0;
                const rate = (course.tva !== undefined && course.tva !== null) ? Number(course.tva) : 20;
                totalTVA += ht * rate / 100;

                return {
                    description: `Formation: ${course.name} - ${course.duree || ''}`,
                    validate: quote.validite,
                    quantity: 1,
                    unitPrice: ht,
                };
            });

            subtotal = quote.coursesId.reduce((acc, course) => acc + (Number(course.ht) || 0), 0);

        } else if (quote.requestQuoteId && quote.requestQuoteId.length > 0) {
            // === Devis issu de requestQuote ===
            const allCourses = quote.requestQuoteId.flatMap(rq => rq.requestQuoteCourse || []);

            items = allCourses.map(course => {
                const ht = Number(course.ht) || 0;
                const quantity = course.quantity || 1;
                const rate = (course.tva !== undefined && course.tva !== null) ? Number(course.tva) : 20;
                totalTVA += ht * quantity * rate / 100;

                return {
                    description: `Formation: ${course.name} - ${course.duree || ''}`,
                    validate: quote.validite,
                    quantity: quantity,
                    unitPrice: ht,
                };
            });

            subtotal = allCourses.reduce((acc, course) => acc + (Number(course.ht) * (course.quantity || 1)), 0);

        } else {
            return res.status(400).json({ message: 'Aucune formation trouvée dans le devis.' });
        }

        // Arrondir les valeurs
        totalTVA = +totalTVA.toFixed(2);
        subtotal = +subtotal.toFixed(2);
        const totalTTC = +(subtotal + totalTVA).toFixed(2);

        const quoteData = {
            type: 'quote',
            number: quote.numeroDevis,
            date: quote.createdAt,
            status: quote.status,
            clientName: `${quote.firstName} ${quote.lastName}`,
            clientEmail: quote.email,
            clientPhone: quote.tel,
            items,
            subtotal: subtotal.toFixed(2),
            taxRate: null,  // TVA variable par ligne, peut rester null
            tax: totalTVA.toFixed(2),
            total: totalTTC.toFixed(2),
            companyName: 'YesCenter',
            companyAddress: '123 Rue Des Jasmins',
            companyEmail: 'contact@yescenter.com',
            companyPhone: '01 23 45 67 89',
            notes: 'Merci pour votre achat.',
            legal: 'TVA FR123456789',
            companyLogoPath: './assets/logo.png',
        };

        const pdfFileName = `devis-${quote.numeroDevis}.pdf`;
        const generatedDir = path.join(__dirname, '..', 'generated');
        const pdfPath = path.join(generatedDir, pdfFileName);

        await generateStyledDocumentPDF(quoteData, pdfFileName);
        await sendDocumentEmail(quote.email, pdfPath, quote.numeroDevis, 'devis');

        quote.status = 'envoyee';
        await quote.save();

        res.json({ message: 'Devis envoyé avec succès' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur lors de l'envoi du devis" });
    }
};
