import { Component, OnInit } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { DocumentService } from 'src/app/services/document.service';
import { SearchService } from 'src/app/services/search.service';

@Component({
  selector: 'app-demandes-devis',
  templateUrl: './demandes-devis.component.html',
  styleUrls: ['./demandes-devis.component.css']
})
export class DemandesDevisComponent implements OnInit {
  demandesDevisTab: any = [];
  clientRequest: any = [];
  groupedRequest: any = [];
  jwt: any;
  decoded: any;
  searchTerm: string = '';
  constructor(private dService: DocumentService,
    private searchSrv: SearchService
  ) { }



  ngOnInit(): void {
    this.jwt = sessionStorage.getItem("token");

    if (this.jwt) {
      this.decoded = jwtDecode(this.jwt);
    }

    // 1:Souscrire à la recherche envoyée depuis le header
    this.searchSrv.currentSearch$.subscribe(term => {
      this.searchTerm = term.toLowerCase();
      this.highlightMatching();
    });
    // 2 recup de ts les requests pour le search aussi
    this.dService.getAllRequestQuotes().subscribe((requests) => {
      console.log("user tel", requests.docs);

      //  traitmnt des demandes en attente : regrouper par email
      let groupedAttente = Object.values(
        requests.docs.reduce((acc: any, rq: any) => {
          if (rq.status === 'en_attente') {
            if (!acc[rq.email]) {
              acc[rq.email] = {
                _id: rq._id,
                email: rq.email,
                firstName: rq.firstName,
                lastName: rq.lastName,
                tel: rq.tel,
                createdAt: rq.createdAt,
                demandes: [],
              };
            }
            acc[rq.email].demandes.push(rq);
          }
          return acc;
        }, {})
      ).map((g: any) => ({ ...g, groupStatus: 'en_attente' }));

      //  traitement des requests par email + seconde exacte d'acceptation
      const groupedTraiteMap: any = {};
      requests.docs
        .filter((rq: any) => rq.status === 'traite')
        .forEach((rq: any) => {
          if (!rq.updatedAt) return;
          const acceptedDate = new Date(rq.updatedAt);
          const key = rq.email + '_' + acceptedDate.toISOString().slice(0, 19); // YYYY-MM-DDTHH:mm:ss
          if (!groupedTraiteMap[key]) {
            groupedTraiteMap[key] = {
              _id: rq._id,
              email: rq.email,
              firstName: rq.firstName,
              lastName: rq.lastName,
              tel: rq.tel,
              createdAt: rq.createdAt,
              demandes: [],
              groupStatus: 'traite'
            };
          }
          groupedTraiteMap[key].demandes.push(rq);
        });

      const groupedTraite = Object.values(groupedTraiteMap);

      //  Fusionner les deux tableaux
      this.demandesDevisTab = [...groupedAttente, ...groupedTraite];

      // Trier par date la plus récente
      this.demandesDevisTab.sort((a: any, b: any) => { //sort: trie de tab
        const dateA = new Date(a.groupStatus === 'traite' ? a.demandes[0].updatedAt : a.createdAt);
        const dateB = new Date(b.groupStatus === 'traite' ? b.demandes[0].updatedAt : b.createdAt);

        return dateB.getTime() - dateA.getTime(); // plus récent en premier
      });

      // Filtrer pour le client connecté
      this.clientRequest = this.demandesDevisTab.filter(
        (group: any) => group.email === this.decoded.email
      );

      console.log("demandesDevisTab:", this.demandesDevisTab);
      console.log("Client requests:", this.clientRequest);
      this.highlightMatching();

    });

  }
  // 3️: Ajouter un flag highlight pour chaque ligne
  highlightMatching() {
    if (!this.searchTerm) {
      this.demandesDevisTab.forEach((group: any) => group.highlight = false);
      return;
    }

    this.demandesDevisTab.forEach((group: any) => {
      group.highlight = (
        group.firstName?.toLowerCase().includes(this.searchTerm) ||
        group.lastName?.toLowerCase().includes(this.searchTerm) ||
        group.tel?.includes(this.searchTerm) ||
        group.email?.toLowerCase().includes(this.searchTerm)
      );
    });
  }

  addToQuote(group: any) {
    const requestQuoteIds = group.demandes.map((d: any) => d._id);

    // Récupérer toutes les courses pour calculer totals
    const allCourses = group.demandes.flatMap((d: any) => d.requestQuoteCourse || []); //recup ts les courses

    let totalHT = allCourses.reduce((sum: any, c: any) => sum + Number(c.ht || 0), 0); //addition de ts les ht de ts les courses
    let totalTVA = allCourses.reduce((sum: any, c: any) => sum + Number(c.tva || 0), 0);
    let totalTTC = allCourses.reduce((sum: any, c: any) => sum + Number(c.prixTTC || 0), 0);

    console.log("TOTALS ", { totalHT, totalTVA, totalTTC });


    let payload = {
      requestQuoteIds,
      ht: totalHT,
      tva: totalTVA,
      totalTTC: totalTTC
    };
    console.log("here payload", payload);

    // Appel au backend
    this.dService.transferToQuote(payload).subscribe(
      (res) => {
        console.log("res after transfert to quote", res);

        // Mettre à jour chaque requestQuote avec le status reçu du BE
        res.statuses.forEach((s: any) => {
          const rq = group.demandes.find((d: any) => d._id === s._id);
          if (rq) {
            rq.status = s.status; // changement sur FE
          }
        });
        group.groupStatus = group.demandes.every((d: any) => d.status === 'traite') ? 'traite' : 'en_attente';

        // Mettre à jour les totaux côté front
        // group.ht = totalHT;
        // group.tva = totalTVA;
        // group.totalTTC = totalTTC;

      },
    );
  }



}

