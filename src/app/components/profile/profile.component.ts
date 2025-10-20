import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { UserService } from 'src/app/services/user.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  decoded: any;
  isEditing: boolean = false;
  tempUser: any = {};
  errorMsg!: any;
  successMsg!: string;
  file!: File;
  selectedFileName!: string;
  constructor(private userService: UserService,
    private router: Router
  ) { }

  ngOnInit(): void {
    let jwt = sessionStorage.getItem("token");
    if (jwt) {
      // if jwt exist into SS so user connected
      // {fN:  , lN:  , role:  }
      this.decoded = jwtDecode(jwt);
    }
    console.log("here decoded", this.decoded);
  }
  updateProfile() {
    this.tempUser = { ...this.decoded }; //spread operator : ... copie de tous l'objet: ts les elements ds l'objet
    this.isEditing = true;
    console.log("here user to edit", this.decoded);

  }
  editUser() {
    this.decoded = { ...this.tempUser };
    console.log("user with new values", this.decoded);
    const fData = new FormData();
    fData.append('id', this.tempUser.id);
    fData.append('firstName', this.tempUser.firstName);
    fData.append('lastName', this.tempUser.lastName);
    fData.append('tel', this.tempUser.tel);
    fData.append('role', this.tempUser.role);
    fData.append('cPwd', this.tempUser.cPwd || '');
    fData.append('nPwd', this.tempUser.nPwd || '');

    if (this.file) {
      fData.append('photo', this.file, this.file.name); // ajoute la photo si sélectionnée
    }

    this.userService.editUserById(fData).subscribe(
      (data) => {
        console.log("response from BE: user after edit with new token", data.token);
        if (data.msg === "Password not match ! try again") {
          // this.errorMsg = data.msg;
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: data.msg,
            customClass: {
              confirmButton: 'btn btn-danger'
            },
            buttonsStyling: false
          });
          return
        } else if (data.msg === "User edited with success (with password)") {
         
          Swal.fire({
            icon: 'success',
            title: this.successMsg = data.msg,
            confirmButtonText: 'OK',

            customClass: {
              confirmButton: 'btn btn-primary'
            },
            buttonsStyling: false  // <== pour que les classes Bootstrap s’appliquent
          }).then(
            (result) => {
              if (result.isConfirmed) {
                sessionStorage.removeItem("token");
                this.router.navigate(["/login"]);
              }
            }
          );
          return
        } else if (data.msg === "User edited with success") {
          sessionStorage.setItem("token", data.token)
          this.decoded = jwtDecode(data.token)
          this.isEditing = false;
          Swal.fire({
            icon: 'success',
            title: this.successMsg = data.msg,
            confirmButtonText: 'OK',

            customClass: {
              confirmButton: 'btn btn-primary'
            },
            buttonsStyling: false  // <== pour que les classes Bootstrap s’appliquent
          });
          return
        } else {
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: 'erreur serveur!!',
            customClass: {
              confirmButton: 'btn btn-danger'
            },
            buttonsStyling: false
          });
        }
      }

    );
  }
  onPhotoSelected(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    if (inputElement && inputElement.files && inputElement.files.length > 0) {
      this.file = inputElement.files[0];
      console.log("here selected file", this.file);
      this.selectedFileName = this.file.name;

    }
  }
}
