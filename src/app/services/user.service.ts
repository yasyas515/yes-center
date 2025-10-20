import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  userUrl: string = "http://localhost:3002/api/users";

  constructor(private http: HttpClient) { }


  signup(user: any, photo: File) {
    let fData = new FormData();
    fData.append("img", photo);
    fData.append("firstName", user.firstName);
    fData.append("lastName", user.lastName);
    fData.append("role", user.role);
    fData.append("email", user.email);
    fData.append("pwd", user.pwd);
    fData.append("tel", user.tel);
    fData.append("adresse", user.adresse);
    return this.http.post<{ msg: string, user:any }>(this.userUrl, fData);
  }
  login(obj: any) {
    return this.http.post<{ msg: string, user: any }>(this.userUrl + "/login", obj);
  }
  getAllUsers() {
    return this.http.get<{ users: any }>(this.userUrl);
  }
  getUserById(id: any) {
    return this.http.get<{ userObj: any, msg: string }>(`${this.userUrl}/${id}`);
  }
  deleteUserById(id: any) {
    return this.http.delete<{ msg: string }>(`${this.userUrl}/${id}`);
  }
  editUserById(user: any) {
    return this.http.put<{ msg: string, token: any }>(this.userUrl, user);

  }
}
