import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { UserService } from 'src/app/services/user.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  // errorMsg!: any;
  constructor(private fBuilder: FormBuilder,
    private userService: UserService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loginForm = this.fBuilder.group({
      email: ['', [Validators.required, Validators.pattern("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-z]{2,4}$")]],
      pwd: ['', Validators.required],
    });
  }
  @Output() closeModal = new EventEmitter<void>();

  onSubmit(event: Event) {
    event.preventDefault();
    console.log('Login info:', this.loginForm.value);
    this.userService.login(this.loginForm.value).subscribe(
      (data) => {
        console.log("here response from BE", data);
        if (data.msg !== "welcom") {
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: "Check your email or/and pwd !",
            // footer: '<a href="#">Why do I have this issue?</a>'
            customClass: {
              confirmButton: 'btn btn-danger'
            },
            buttonsStyling: false
          });
          // this.errorMsg = 'check your email or/and pwd!'
        } else {
          console.log("here token", data.user);
          sessionStorage.setItem("token", data.user);
          let decodedToken: any = jwtDecode(data.user);
          console.log("here decoded", decodedToken);

          if (decodedToken.role == 'client') {
            this.router.navigate(['/dashboardClient']);
          } else if (decodedToken.role == 'agent') {
            this.router.navigate(['/dashboardComptable']);
          } else {
            this.router.navigate(['/admin']);

          }
        }
      }
    );
    this.close();
  }

  close() {
    this.closeModal.emit();
  }
}
