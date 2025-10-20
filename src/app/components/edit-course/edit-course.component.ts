import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CourseService } from 'src/app/services/course.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-edit-course',
  templateUrl: './edit-course.component.html',
  styleUrls: ['./edit-course.component.css']
})
export class EditCourseComponent implements OnInit {
  courseObj: any = {};
  file!: File;
  selectedFileName!: string;
  constructor(private activatedRoute: ActivatedRoute,
    private cService: CourseService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // get id from path
    let courseId = this.activatedRoute.snapshot.params['id'];
    // get match by id
    this.cService.getCourseById(courseId).subscribe(
      (data) => {
        console.log("here data from BE", data);
        this.courseObj = data.courseObj;
        console.log("courseobj", this.courseObj);

      }
    );
  }
  editCourse() {
    const fData = new FormData();
    fData.append('id', this.courseObj._id);
    fData.append('name', this.courseObj.name);
    fData.append('cat', this.courseObj.cat);
    fData.append('niveau', this.courseObj.niveau);
    fData.append('duree', this.courseObj.duree);
    fData.append('prixTTC', this.courseObj.prixTTC);
    fData.append('ht', this.courseObj.ht);
    fData.append('tva', this.courseObj.tva);
    fData.append('description', this.courseObj.description);

    if (this.file) {
      fData.append('photo', this.file, this.file.name); // ajoute la photo si sélectionnée
    }
    console.log("this new values", this.courseObj);
    this.cService.editCourseById(fData).subscribe(
      (data) => {
        console.log("here response from BE: after editing course", data);
        Swal.fire({
          icon: 'success',
          title: "Modification avec succée..",
          confirmButtonText: 'OK',

          customClass: {
            confirmButton: 'btn btn-primary'
          },
          buttonsStyling: false  // <== pour que les classes Bootstrap s’appliquent
        }).then(
          (res) => {
            this.router.navigate(["admin"]);

          }
        );
      }
    );
  }
  onPhotoSelected(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    if (inputElement && inputElement.files && inputElement.files.length > 0) {
      this.file = inputElement.files[0];
      console.log("here selected file course", this.file);
      this.selectedFileName = this.file.name;
    }
  }
}
