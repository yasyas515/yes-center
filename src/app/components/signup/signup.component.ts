import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from 'src/app/services/user.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent implements OnInit {
  signupForm!: FormGroup;
  file!: File;
  path!: string;
  selectedFileName: string | null = null; // pour afficher le nom

  constructor(private fBuilder: FormBuilder,
    private userService: UserService,
    private router: Router) { }

  ngOnInit(): void {
    this.path = this.router.url; //get path apres base url
    this.signupForm = this.fBuilder.group({
      firstName: ["", [Validators.required, Validators.minLength(3)]],
      lastName: ["", [Validators.required, Validators.minLength(5)]],
      email: ["", [Validators.required, Validators.pattern("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-z]{2,4}$")]],
      tel: ["", [Validators.required, Validators.pattern(/^((\+216)|0)?[2-9][0-9]{7}$/)]],//valide les numéros tunisiens à 8 chiffres 
      // commençant par 2-9, avec ou sans indicatif
      adresse: ["", [Validators.required, Validators.minLength(5), Validators.pattern(/^[a-zA-Z0-9\s,'\-éèàêçùâôîïüÉÈÀÊÇÙÂÔÎÏÜ]+$/)]],
      pwd: ["", [Validators.required, Validators.minLength(4), Validators.maxLength(8), Validators.pattern(/^(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>/?]).+$/)]],
      photo: [],
    });

  }

  signup() {
    if (this.path == "/signup") {
      this.signupForm.value.role = 'client';
    } else if (this.path == "/signupAgent") {
      this.signupForm.value.role = 'agent';
    } else {
      this.signupForm.value.role = 'admin';

    }
    console.log("here new user", this.signupForm.value);
    this.userService.signup(this.signupForm.value, this.file).subscribe(
      (userData) => {
        console.log("here resp from BE", userData.user);
        if (userData.msg === 'user already exist') {
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: "User Already exist! try new email",
            customClass: {
              confirmButton: 'btn btn-danger'
            },
            buttonsStyling: false
          });
        } else {
          Swal.fire({
            icon: 'success',
            title: ' Welcom ! Account Created Successfully.',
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
