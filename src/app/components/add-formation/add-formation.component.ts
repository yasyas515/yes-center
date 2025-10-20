import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { CourseService } from 'src/app/services/course.service';

@Component({
  selector: 'app-add-formation',
  templateUrl: './add-formation.component.html',
  styleUrls: ['./add-formation.component.css']
})
export class AddFormationComponent implements OnInit {
  formationObj: any = {};
  file!: File;
  selectedFileName: string | null = null; // pour afficher le nom

  constructor(private cService: CourseService,
    private router: Router
  ) { }

  ngOnInit(): void {
  }

  calculTTC() {
    let ht = Number(this.formationObj.ht);
    let tva = Number(this.formationObj.tva);
    this.formationObj.prixTTC = ht + (ht * tva / 100);
  }
  addFormation() {
    this.formationObj.date = new Date().toISOString().split('T')[0];

    console.log('Formation enregistrée :', this.formationObj);
    this.cService.addCourse(this.formationObj, this.file).subscribe(
      (course) => {
        console.log("here res from BE", course);
        this.router.navigate(['/admin']);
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
