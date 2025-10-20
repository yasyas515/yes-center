import { Component, OnInit } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { DocumentService } from 'src/app/services/document.service';

@Component({
  selector: 'app-factures-tab',
  templateUrl: './factures-tab.component.html',
  styleUrls: ['./factures-tab.component.css']
})
export class FacturesTabComponent implements OnInit {
  facturesTab: any = [];
  clientInvoices: any = [];
  jwt: any;
  decoded: any;

  constructor(private dService: DocumentService) { }

  ngOnInit(): void {
    this.jwt = sessionStorage.getItem("token");
    // token exist into SS so user is connected
    if (this.jwt) {
      // decoding of jwt (token): {fname: , lname: , role: }
      this.decoded = jwtDecode(this.jwt);
    }
    this.dService.getAllInvoices().subscribe(
      (invoices) => {
        console.log("here invoices from BE", invoices);
        if (invoices.docs && invoices.docs.length > 0) {
          this.facturesTab = invoices.docs;
          console.log("facturestab", this.facturesTab);

          this.clientInvoices = this.facturesTab.filter((quote: any) => {
            let fromRequestQuote = Array.isArray(quote.requestQuoteId) &&
              quote.requestQuoteId.some((rq: any) => rq.userId === this.decoded.id);

            let fromManualQuote = quote.email === this.decoded.email;
             let fromCart = this.facturesTab.some((facture: any) => {
              return facture.userId && facture.userId.email === this.decoded.email;
            });
            console.log("factuserid", this.facturesTab.userId);
            console.log("fromcart", fromCart);

            return fromRequestQuote || fromManualQuote || fromCart;
          });
          // Pour le client
          this.clientInvoices.sort((a: any, b: any) => {
            const dateA = new Date(a.updatedAt || a.createdAt);
            const dateB = new Date(b.updatedAt || b.createdAt);
            return dateB.getTime() - dateA.getTime(); // plus récent en premier
          });

          // Pour le comptable/admin
          this.facturesTab.sort((a: any, b: any) => {
            const dateA = new Date(a.updatedAt || a.createdAt);
            const dateB = new Date(b.updatedAt || b.createdAt);
            return dateB.getTime() - dateA.getTime(); // plus récent en premier
          });

          console.log("here clientinvoices from BE:", this.clientInvoices);

        } else {
          this.facturesTab = [];
          this.clientInvoices = [];
        }
      }
    );
  }
  openPdf(inv: any) {
    this.dService.getDocPdf(inv.numeroFacture).subscribe((blob: Blob) => {
      const fileURL = URL.createObjectURL(blob);
      window.open(fileURL, '_blank');
    });
  }
  payerFacture(id: any) {
    let i = this.facturesTab.findIndex((d: any) => d._id === id);
    if (i === -1) {
      console.log("no index");
      return;
    }

    let invoice = this.facturesTab[i];
    let payload = {
      _id: id,
      // remise: invoice.remise,
      ht: invoice.ht,
      tva: invoice.tva,
      prixTTC: invoice.prixTTC,
      status: 'paye'
    };
    this.dService.editDocById(payload).subscribe({
      next: (res: any) => {
        console.log("here response after edit status facture to payer:", res.msg);
        this.facturesTab[i] = res.doc; // mettre à jour l'affichage avec la version du BE
      },

    });
  }

}
