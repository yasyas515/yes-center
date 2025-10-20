import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CourseService } from 'src/app/services/course.service';
import { DocumentService } from 'src/app/services/document.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-devis',
  templateUrl: './devis.component.html',
  styleUrls: ['./devis.component.css']
})
export class DevisComponent implements OnInit {
  quoteId: any = {};
  quote: any = {};
  courseTab: any[] = [];
  selectedCourses: any[] = [];
  path!: string
  devisObj = {
    firstName: '',
    lastName: '',
    email: '',
    tel: '',
    validite: '',
    type: 'quote',
    status: '',
    ht: '',
    tva: '',
    totalTTC: 0,
    prixTTC: 0,
    name: '',
    dateCre: new Date(),
    numeroDevis: '',
    coursesId: [] as string[],
  };
  constructor(private cService: CourseService,
    private dService: DocumentService,
    private activatedRoute: ActivatedRoute,
    private router: Router

  ) { }

  ngOnInit(): void {
    this.path = this.router.url;
    this.quoteId = this.activatedRoute.snapshot.params['id'];
    this.dService.getDocById(this.quoteId).subscribe(
      (quoteRes) => {
        this.quote = quoteRes.docObj;

        this.devisObj.ht = this.quote.requestQuoteId?.[0]?.requestQuoteCourse?.[0]?.ht || 0;
        this.devisObj.tva = this.quote.requestQuoteId?.[0]?.requestQuoteCourse?.[0]?.tva || 0;
        this.devisObj.prixTTC = this.quote.requestQuoteId?.[0]?.requestQuoteCourse?.[0]?.prixTTC || 0;
      }
    );

    this.cService.getAllCourses().subscribe(
      (courses) => {
        console.log("here all courses", courses);
        this.courseTab = courses.courses;
      }
    );
  }

  calculeTotalTTC(): number {
    let total = 0;
    for (let course of this.selectedCourses) {
      total += Number(course.prixTTC); // prixTTC doit venir de la DB
    }
    return total;
  }

  sendQuote() {
   
    this.devisObj.totalTTC = this.calculeTotalTTC();
    this.devisObj.numeroDevis = this.generateNumDevis();
    this.devisObj.status = 'envoyee';
    this.devisObj.type = 'quote';
    this.dService.addDoc(this.devisObj).subscribe(
      (response) => {
        console.log('Devis envoyé :', response);
        this.dService.sendQuote(response.docSaved._id).subscribe({
          next: () => Swal.fire({
            icon: 'success',
            title: ' Bingo! Devis envoyé au client avec succé.',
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
          error: (err) => console.error("error in send devis", err),
        });
      }
    );
  }
  sendQuoteTraited() {
    // le payload à partir de devis courant
    let payload: any = {
      _id: this.quoteId,
      validite: this.devisObj.validite,
      // ht: this.devisObj.ht,
      // tva: this.devisObj.tva,
      // prixTTC: this.devisObj.prixTTC,
      
      status: 'envoyee'
    };
    console.log("here payload", payload);

    this.dService.editDocById(payload).subscribe(
      (res: any) => {
        console.log("here response after edit status quote", res.msg);
        // mettre à jour localement l'objet avec la réponse
        this.devisObj = res.doc;
        this.dService.sendQuote(payload._id).subscribe({
          next: () => Swal.fire({
            icon: 'success',
            title: ' Bingo! Devis envoyé au client avec succé.',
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
          error: (err) => console.error("error in send devis", err),
        });
      },
    );
  }

  generateNumDevis() {
    return 'DEV-2025-' + Math.floor(1000 + Math.random() * 9000);
  }

  // Suivre les changements du select 
  miseAJourSelectedCourses() {
    if (this.devisObj.coursesId.length > 0) {
      this.selectedCourses = this.courseTab.filter((course: any) =>
        this.devisObj.coursesId.includes(course._id)
      );
    } else {
      this.selectedCourses = [];

    }

  }

}



