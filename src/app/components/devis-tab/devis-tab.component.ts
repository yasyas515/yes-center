import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { log } from 'console';
import { jwtDecode } from 'jwt-decode';
import { DocumentService } from 'src/app/services/document.service';

@Component({
  selector: 'app-devis-tab',
  templateUrl: './devis-tab.component.html',
  styleUrls: ['./devis-tab.component.css']
})
export class DevisTabComponent implements OnInit {
  devisTab: any = [];
  path!: any;
  clientQuotes: any = [];
  jwt: any;
  decoded: any;
  requestQuoteObj: any = {};
  requestQuoteId: any = {}; //id de demande devis accepté et transferé en devis

  constructor(private dService: DocumentService,
    private router: Router,

  ) { }

  ngOnInit(): void {
    this.jwt = sessionStorage.getItem("token");
    if (this.jwt) {
      this.decoded = jwtDecode(this.jwt);
      console.log("decoded", this.decoded);

      this.dService.getAllQuotes().subscribe(
        (quotes) => {
          if (quotes.docs && quotes.docs.length > 0) {
            this.devisTab = quotes.docs;
            console.log("devistab", this.devisTab);

            this.clientQuotes = this.devisTab.filter((quote: any) => {


              let fromRequestQuote = Array.isArray(quote.requestQuoteId) &&
                quote.requestQuoteId.some((rq: any) => rq.userId === this.decoded.id);

              let fromManualQuote = quote.email === this.decoded.email;
              console.log("here clientquotes", this.clientQuotes);

              return fromRequestQuote || fromManualQuote;

            });
            // Pour le client
            this.clientQuotes.sort((a: any, b: any) => {
              const dateA = new Date(a.updatedAt || a.createdAt);
              const dateB = new Date(b.updatedAt || b.createdAt);
              return dateB.getTime() - dateA.getTime(); // plus récent en premier
            });

            // Pour le comptable/admin
            this.devisTab.sort((a: any, b: any) => {
              const dateA = new Date(a.updatedAt || a.createdAt);
              const dateB = new Date(b.updatedAt || b.createdAt);
              return dateB.getTime() - dateA.getTime(); // plus récent en premier
            });

            console.log("clientquote:", this.clientQuotes);

          } else {
            this.devisTab = [];
            this.clientQuotes = [];
          }
        }
      );
    }
  }

  devientDevis(id: any) {
    // rediriger vers l’édition du devis
    this.router.navigate([`/addToQuote/${id}`]);
  }
  devientFacture(id: any) {
    // rediriger vers l’édition du facture
    this.router.navigate([`/addToFacture/${id}`]);
  }
  openPdf(devis: any) {
    this.dService.getDocPdf(devis.numeroDevis).subscribe((blob: Blob) => {
      const fileURL = URL.createObjectURL(blob);
      window.open(fileURL, '_blank');
    });
  }


  acceptQuote(id: any) {
    let i = this.devisTab.findIndex((d: any) => d._id === id);
    if (i === -1) {
      console.log("no index");
      return;
    }
    let payload = {
      _id: id,
      status: 'accepte'
    };
    this.dService.editDocById(payload).subscribe({
      next: (res: any) => {
        console.log("here response after edit status quote to accept", res.msg);
        this.devisTab[i].status = res.doc.status; // mettre à jour l'affichage avec la version du BE
      },

    });
  }
  refusQuote(id: any) {
    let i = this.devisTab.findIndex((d: any) => d._id === id);
    if (i === -1) {
      console.log("no index");
      return;
    }

    let quote = this.devisTab[i];
    let payload = {
      _id: id,
      validite: quote.validite,
      ht: quote.ht,
      tva: quote.tva,
      prixTTC: quote.prixTTC,
      status: 'refuse'
    };
    this.dService.editDocById(payload).subscribe({
      next: (res: any) => {
        console.log("here response after edit status quote to refuser:", res.msg);
        this.devisTab[i] = res.doc; // mettre à jour l'affichage avec la version du BE
      },

    });
  }



}
