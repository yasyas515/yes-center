import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CourseService } from 'src/app/services/course.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-courses-table',
  templateUrl: './courses-table.component.html',
  styleUrls: ['./courses-table.component.css']
})
export class CoursesTableComponent implements OnInit {
  coursesTab: any = [];
  constructor(private cService: CourseService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cService.getAllCourses().subscribe(
      (allCourses) => {
        console.log("here res from BE", allCourses);
        this.coursesTab = allCourses.courses;
      }
    );
  }
  editCourse(id: any) {
    this.router.navigate([`editCourse/${id}`]);
  }

  deleteCourse(id: any) {
    Swal.fire({
      icon: "error",
      title: "Attention...",
      text: "Voulez vous supprimer cette formation ?",
      customClass: {
        confirmButton: 'btn btn-danger'
      },
      buttonsStyling: false
    }).then(
      (response) => {
        this.cService.deleteCourseById(id).subscribe(
          (data) => {

            console.log("here is response from BE: course deleted", data);
            this.cService.getAllCourses().subscribe(
              (data) => {
                this.coursesTab = data.courses;
                console.log("here is response from BE: get all courses", data);
              }
            );
          }
        );
      }

    );

  }
}
