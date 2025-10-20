import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CourseService {

  courseUrl: string = "http://localhost:3002/api/courses";

  constructor(private http: HttpClient) { }

  getAllCourses() {
    return this.http.get<{ courses: any }>(this.courseUrl);
  }
  addCourse(course: any, photo: File) {
    let fData = new FormData();
    fData.append("img", photo);
    fData.append("name", course.name);
    fData.append("ht", course.ht);
    fData.append("tva", course.tva);
    fData.append("prixTTC", course.prixTTC);
    fData.append("duree", course.duree);
    fData.append("description", course.description);
    fData.append("niveau", course.niveau);
    fData.append("cat", course.cat);
    fData.append("date", course.date);
    return this.http.post<{ msg: string }>(this.courseUrl, fData);
  }
  getCourseById(id: any) {
    return this.http.get<{ courseObj: any, msg: string }>(`${this.courseUrl}/${id}`);
  }
  deleteCourseById(id: any) {
    return this.http.delete<{ msg: string }>(`${this.courseUrl}/${id}`);
  }
  editCourseById(courseData: FormData) {
    return this.http.put<{ msg: string }>(this.courseUrl, courseData);

  }
}
