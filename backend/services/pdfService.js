const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

function drawTableRow(doc, y, item, qty, unitPrice, lineTotal, showValidate) {
    doc
        .fontSize(10)
        .text(item.description, 50, y, { width: 180 })
        .text(qty, 230, y, { width: 40, align: 'right' })
        .text(unitPrice + ' dt', 280, y, { width: 80, align: 'right' });

    if (showValidate) {
        const validate = item.validate ? item.validate : '-';
        doc
            .text(validate, 370, y, { width: 80, align: 'right' })
            .text(lineTotal + ' dt', 460, y, { width: 80, align: 'right' });
    } else {
        doc.text(lineTotal + ' dt', 370, y, { width: 80, align: 'right' });
    }
}

function generateStyledDocumentPDF(document, outputFileName) {
    const docType = document.type === 'quote' ? 'devis' : 'facture';
    const showValidate = document.type === 'quote';

    return new Promise((resolve, reject) => {
        try {
            // Chemin absolu vers backend/generated
            const generatedDir = path.join(__dirname, '..', 'generated');

            // Crée le dossier s'il n'existe pas
            if (!fs.existsSync(generatedDir)) {
                fs.mkdirSync(generatedDir, { recursive: true });
            }

            // Chemin complet du fichier PDF
            const outputFilePath = path.join(generatedDir, outputFileName);

            const doc = new PDFDocument({ size: 'A4', margin: 40 });
            const stream = fs.createWriteStream(outputFilePath);
            doc.pipe(stream);

            // ===== HEADER =====
            const defaultLogoPath = path.join(__dirname, 'default-logo.png');

            if (document.companyLogoPath && fs.existsSync(document.companyLogoPath)) {
                doc.image(document.companyLogoPath, 40, 30, { width: 100 });
            } else if (fs.existsSync(defaultLogoPath)) {
                doc.image(defaultLogoPath, 30, 30, { width: 90 });
            }

            doc
                .fontSize(18)
                .text(document.companyName || 'YesCenter', 300, 30, { align: 'right' })
                .fontSize(10)
                .text(document.companyAddress || '', { align: 'right' })
                .text(document.companyEmail || '', { align: 'right' })
                .text(document.companyPhone || '', { align: 'right' });

            doc.moveDown(2);

            // ===== INFOS CLIENT / DOCUMENT =====
            const top = 140;
            const tableTop = 240;

            doc
                .fontSize(12)
                .text(`${docType.charAt(0).toUpperCase() + docType.slice(1)} : #${document.number}`, 50, top)
                .text(`Date : ${new Date(document.date).toLocaleDateString()}`, 50, top + 15)
                .text(`Statut : ${document.status}`, 50, top + 30);

            doc
                .fontSize(12)
                .text('Destinataire :', 300, top)
                .fontSize(10)
                .text(`${document.clientName}`, 300, top + 15)
                .text(`${document.clientEmail}`, 300, top + 30)
                .text(`${document.clientPhone || ''}`, 300, top + 45);

            doc.moveDown(2);

            // ===== TABLEAU =====
            doc
                .fontSize(12)
                .text('Description', 50, tableTop)
                .text('Qté', 230, tableTop, { width: 40, align: 'right' })
                .text('Prix Unitaire', 280, tableTop, { width: 80, align: 'right' });

            if (showValidate) {
                doc
                    .text('Validité', 370, tableTop, { width: 80, align: 'right' })
                    .text('Montant', 460, tableTop, { width: 80, align: 'right' });
            } else {
                doc.text('Montant', 370, tableTop, { width: 80, align: 'right' });
            }

            doc.moveTo(50, tableTop + 15).lineTo(540, tableTop + 15).stroke();

            // ===== LIGNES DU TABLEAU =====
            let y = tableTop + 25;
            document.items.forEach(item => {
                const qty = 1;
                const total = qty * item.unitPrice;
                drawTableRow(doc, y, item, qty, item.unitPrice, total, showValidate);
                y += 20;
            });

            // ===== TOTALS =====
            const summaryTop = y + 20;
            doc
                .fontSize(10)
                .text('Prix HT :', 350, summaryTop, { width: 100, align: 'right' })
                .text(`${document.subtotal} dt`, 450, summaryTop, { align: 'right' });

            doc
                .text(`TVA(20%):`, 350, summaryTop + 15, { width: 100, align: 'right' })
                .text(`${document.tax} dt`, 450, summaryTop + 15, { align: 'right' });

            doc
                .fontSize(12)
                .text('Total TTC :', 350, summaryTop + 35, { width: 100, align: 'right' })
                .text(`${document.total} dt`, 450, summaryTop + 35, { align: 'right' });

            // ===== FOOTER =====
            doc
                .fontSize(10)
                .text(document.notes || 'Merci pour votre confiance.', 50, 700, { align: 'center', width: 500 });

            doc
                .fontSize(8)
                .text(document.legal || '', 50, 760, { align: 'center', width: 500 });

            doc.end();

            stream.on('finish', () => resolve(outputFilePath));
            stream.on('error', reject);
        } catch (err) {
            reject(err);
        }
    });
}

module.exports = {
    generateStyledDocumentPDF
};
