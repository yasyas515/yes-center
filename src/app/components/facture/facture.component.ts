import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { CartService } from 'src/app/services/cart.service';
import { CourseService } from 'src/app/services/course.service';
import { DocumentService } from 'src/app/services/document.service';
import Swal from 'sweetalert2';



@Component({
  selector: 'app-facture',
  templateUrl: './facture.component.html',
  styleUrls: ['./facture.component.css']
})
export class FactureComponent implements OnInit {
  decoded: any;
  isManual = false;
  isFromQuote = false;
  isFromCart = false;
  path!: any;
  quoteId: any = {};
  foundQuote: any = {};
  courseTab: any[] = [];
  selectedCourses: any[] = [];
  factureForm!: FormGroup;
  // panier
  panierItems: any[] = [];  // les produits du panier
  // totalTTC: number = 0;     // total TTC du panier
  panierForm: any;          // ngForm
  remiseValue: number = 0;  // valeur de remise
  entreprise!: any;
  matriculeFisc!: any;  // valeur de remise
  clientInfo: any = {};     // infos client  ht!: any;
  tva!: any;
  ht!: any;
  totalTTC!: any;
  constructor(private fBuilder: FormBuilder,
    private dService: DocumentService,
    private cService: CourseService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private cartService: CartService
  ) { }

  ngOnInit(): void {
    // Récupérer les infos du client depuis le token (si connecté)
    const token = sessionStorage.getItem('token');
    if (token) {
      this.decoded = jwtDecode(token);
      this.clientInfo = {
        _id: this.decoded.id,
        firstName: this.decoded.firstName,
        lastName: this.decoded.lastName,
        email: this.decoded.email,
        tel: this.decoded.tel,

      };
    }
    this.path = this.router.url;
    this.quoteId = this.activatedRoute.snapshot.params['id'];

    if (this.path.startsWith('/addToFacture/') && this.quoteId) {
      this.isFromQuote = true;
    } else if (this.path === '/addFromCart') {
      this.isFromCart = true;
    } else if (this.path === '/addFacture') {
      this.isManual = true;
    }
    this.factureForm = this.fBuilder.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      entreprise: [''],
      tel: ['', Validators.required],
      email: ['', Validators.required],
      remise: [''],
      matriculeFisc: [''],
      coursesId: []
    });

    // Récupérer le panier depuis sessionStorage ou CartService
    this.panierItems = this.cartService.getItems();
    console.log("here items from panier", this.panierItems);

    this.totalTTC = this.panierItems.reduce((sum, item) => sum + item.prixTTC * item.quantity, 0);


    this.cService.getAllCourses().subscribe(
      (courses) => {
        console.log("here all coursetab", courses);
        this.courseTab = courses.courses;
      }
    );

    this.dService.getDocById(this.quoteId).subscribe(
      (document) => {
        console.log("here foundquote to transfert to facture", document);
        this.foundQuote = document.docObj;

        // Remplissage formulaire
        this.factureForm.patchValue({
          firstName: this.foundQuote.firstName,
          lastName: this.foundQuote.lastName,
          entreprise: this.foundQuote.entreprise,
          tel: this.foundQuote.tel,
          email: this.foundQuote.email,
          numeroFacture: '',
          coursesId: this.foundQuote.coursesId || []
        });

        // Calcul des totaux
        if (this.foundQuote.prixTTC && this.foundQuote.prixTTC > 0) {
          // Devis automatique (1 formation)
          this.totalTTC = Number(this.foundQuote.prixTTC);
          this.ht = Number(this.foundQuote.ht) || 0;
          this.tva = Number(this.foundQuote.tva) || 0;
        } else if (this.foundQuote.totalTTC && this.foundQuote.totalTTC > 0) {
          // Devis manuel (plusieurs formations)
          this.totalTTC = Number(this.foundQuote.totalTTC);

          const totalHT = (this.foundQuote.coursesId || []).reduce((sum: number, course: any) => sum + (course.ht || 0), 0);
          const totalTVA = (this.foundQuote.coursesId || []).reduce((sum: number, course: any) => sum + (course.tva || 0), 0);

          if (totalHT === 0 && totalTVA === 0) {
            const tauxTVA = 0.2;
            this.ht = this.totalTTC / (1 + tauxTVA);
            this.tva = this.totalTTC - this.ht;
          } else {
            this.ht = totalHT;
            this.tva = totalTVA;
          }
        } else {
          // Cas par défaut ou données manquantes
          this.ht = 0;
          this.tva = 0;
          this.totalTTC = 0;
        }
        console.log('Calculs totaux -> HT:', this.ht, 'TVA:', this.tva, 'TTC:', this.totalTTC);
      }
    );

    // 
    const nav = history.state;

    if (nav.items) {
      console.log('Articles du panier:', nav.items); // <--- CartItem[]
      console.log('Total:', nav.total); // <--- number
    }
  }


  calculeTotalTTC(): number {
    let total = 0;
    for (let course of this.selectedCourses) {
      total += Number(course.prixTTC); // prixTTC doit venir de la DB
    }
    return total;
  }
  // Suivre les changements du select multiple
  miseAJourSelectedCourses() {
    let coursesId: any[] = this.factureForm.get('coursesId')?.value || [];

    if (coursesId.length > 0) {
      this.selectedCourses = this.courseTab.filter((course: any) =>
        coursesId.includes(course._id)
      );
      console.log("selected course", this.selectedCourses);
      for (let i = 0; i < this.selectedCourses.length; i++) {
        this.ht = this.selectedCourses[i].ht;
        this.tva = this.selectedCourses[i].tva;
      }
    } else {
      this.selectedCourses = [];

    }

  }

  generatedNumFacture() {
    return 'FAC-2025-' + Math.floor(1000 + Math.random() * 9000);

  }
  sendFacture() {
    this.factureForm.value.type = "invoice";
    this.factureForm.value.status = "envoyee";
    this.factureForm.value.prixTTC = this.calculeTotalTTC();
    this.factureForm.value.ht = this.ht;
    this.factureForm.value.tva = this.tva;
    this.factureForm.value.numeroFacture = this.generatedNumFacture();
    this.dService.addDoc(this.factureForm.value).subscribe(
      (response) => {
        console.log("here res from BE after add doc", response);

      }
    );
    console.log("here facture:", this.factureForm.value);
  }

  addToInvoice(id: any) {
    this.dService.transferToInvoice(id).subscribe({
      next: (res) => {
        console.log("here new status ", res.quote.status);
        // mettre à jour l’affichage 
        this.foundQuote.status = res.quote.status; // 'transformé en facture'
        console.log("here quote transformé to invoice", this.foundQuote);
        // console.log("FACTURE ENVOYÉE :", JSON.stringify(res.invoice));

        this.dService.sendInvoice(res.invoice._id).subscribe({

          next: () => Swal.fire({
            icon: 'success',
            title: ' Bingo! Facture envoyé au client avec succés.',
            confirmButtonText: 'OK',

            customClass: {
              confirmButton: 'btn btn-primary'
            },
            buttonsStyling: false  // <== pour que les classes Bootstrap s’appliquent
          }).then(
            (data) => {
              this.router.navigate(['/dashboardComptable']);

            }
          ),
          error: (err) => console.error("error in sendinvoice", err),

        }

        );
      },
      error: (err) => {
        console.error('Erreur lors du transfert en facture', err);
      }
    });



  }
  sendInvoiceFromCart() {
    let coursesList = this.courseTab || []; // ou récupérer depuis service

    let itemsWithDetails = this.panierItems.map(item => {
      let course = coursesList.find(c => c._id === item.courseId);
      return {
        name: item.name,
        quantity: item.quantity,
        ht: course?.ht || 0,
        tva: course?.tva || 0,
        prixTTC: Number(item.prixTTC) || 0
      };
    });
    let invoiceData = {
      client: this.clientInfo,
      userId: this.decoded.id,
      items: itemsWithDetails,
      totalTTC: this.totalTTC,
      remise: this.remiseValue || 0,
      entreprise: this.entreprise || '',
      matriculeFisc: this.matriculeFisc || 0,
      type: 'invoice',
      status: 'paye',
      numeroFacture: this.generatedNumFacture(),
      date: new Date()
    };

    console.log('Facture depuis le panier:', invoiceData);
    this.dService.addDoc(invoiceData).subscribe(
      (response) => {
        console.log("here res from BE after add inv cart", response);
        this.dService.sendInvoice(response.docSaved._id).subscribe(
        );
        Swal.fire({
          icon: 'success',
          title: ' Bingo! Facture payée avec succés.',
          confirmButtonText: 'OK',

          customClass: {
            confirmButton: 'btn btn-primary'
          },
          buttonsStyling: false  // <== pour que les classes Bootstrap s’appliquent
        })
      }
    );
    console.log("here facture cart:", invoiceData);

    // stockage temporaire
    sessionStorage.setItem('lastInvoice', JSON.stringify(invoiceData));

    // Vider le panier après validation 
    this.cartService.clearCart();
    sessionStorage.removeItem('invoiceDraft');

    this.router.navigate(['/dashboardClient']);

  }

}
