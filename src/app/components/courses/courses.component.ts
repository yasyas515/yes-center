import { Component, OnInit } from '@angular/core';
import { CourseService } from 'src/app/services/course.service';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.css']
})
export class CoursesComponent implements OnInit {
  coursesTab: any = [
  ];
  showModalForm: boolean = false;
  devisObj: any = {};
  constructor(private cService: CourseService) { }

  ngOnInit(): void {
    this.cService.getAllCourses().subscribe(
      (courses) => {
        console.log("here response from BE", courses);
        this.coursesTab = courses.courses;
      }
    );
  }



}
