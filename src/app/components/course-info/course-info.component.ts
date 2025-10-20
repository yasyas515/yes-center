import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CourseService } from 'src/app/services/course.service';
import { DocumentService } from 'src/app/services/document.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-course-info',
  templateUrl: './course-info.component.html',
  styleUrls: ['./course-info.component.css']
})
export class CourseInfoComponent implements OnInit {
  showModalForm: boolean = false;
  devisObj: any = {};
  courseObj: any = {};
  errorMsg!: string;
  constructor(private activatedRoute: ActivatedRoute,
    private cService: CourseService,
    private dService: DocumentService,
    private router: Router
  ) { }

 ngOnInit(): void {
  this.activatedRoute.params.subscribe(params => {
    let courseId = params['id'];
    console.log("here id:", courseId);
    if (courseId) {
      this.cService.getCourseById(courseId).subscribe(course => {
        this.courseObj = course.courseObj;
      });
    }
  });
}


  openFormQuote() {
    this.showModalForm = true;
  }
  closeFormQuote() {
    this.showModalForm = false;
  }

  sendQuote() {
    this.devisObj.requestQuoteCourse = this.courseObj._id;
    this.devisObj.type = 'requestQuote';
    // this.devisObj.status='en_attente';

    console.log("here devis", this.devisObj);
    this.dService.addDoc(this.devisObj).subscribe(
      (response) => {
        console.log("here response after send quoterequest from BE", response);
      });


    // Afficher l'alerte SweetAlert2
    Swal.fire({
      icon: 'success',
      title: 'Devis envoyé !',
      text: 'Votre demande de devis a été transmise avec succès.',
      confirmButtonText: 'OK',
      customClass: {
        confirmButton: 'btn btn-primary'
      },
      buttonsStyling: false  // <== pour que les classes Bootstrap s’appliquent
    }).then(
            (result) => {
              if (result.isConfirmed) {
                this.router.navigate(['/login']);
              }
            }
          );
    this.closeFormQuote();
  }


}
