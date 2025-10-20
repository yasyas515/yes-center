import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { CartService } from 'src/app/services/cart.service';
import { CourseService } from 'src/app/services/course.service';
import { DocumentService } from 'src/app/services/document.service';
import { CartItem } from '../../models/cart-item.model';

import Swal from 'sweetalert2';


@Component({
  selector: 'app-course',
  templateUrl: './course.component.html',
  styleUrls: ['./course.component.css']
})
export class CourseComponent implements OnInit {
  @Input() courseObj: any = {};
  devisObj: any = {};
  userId!: any
  decoded!: any;
  showModalForm: boolean = false;
  jwt: any;
  constructor(private router: Router,
    private dService: DocumentService,
    private cartService: CartService,
  ) { }

  ngOnInit(): void {
    this.jwt = sessionStorage.getItem("token");
    // token exist into SS so user is connected
    if (this.jwt) {
      // decoding of jwt (token): {fname: , lname: , role: }
      this.decoded = jwtDecode(this.jwt);
    }
    console.log("here decoded", this.decoded);
    console.log("courseObj reçu:", this.courseObj?._id);
    console.log("courseObj reçu:", this.courseObj);

  }

  readMore(id: any) {
    this.router.navigate([`courseInfo/${id}`]);
  }

  openFormQuote() {
    this.showModalForm = true;

  }
  closeFormQuote() {
    this.showModalForm = false;

  }
  isNotConnected(): boolean {
    if (!this.jwt || !this.decoded) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Connectez vous pour passer une demande!",
        customClass: {
          confirmButton: 'btn btn-danger'
        },
        buttonsStyling: false
      }).then(
        (data) => {
          this.router.navigate(['/login']);

        }
      );
      return true;
    }
    return false;
  }
  handleQuoteClick() {
    if (this.isNotConnected()) {
      return; // on bloque ici si non connecté
    }

    this.openFormQuote(); // sinon ouvre le formulaire
  }
  addToCart() {
    const item: CartItem = {
      courseId: this.courseObj._id,
      name: this.courseObj.name,
      prixTTC: this.courseObj.prixTTC,
      quantity: 1
    };
    this.cartService.addToCart(item);
    this.closeFormQuote();

  }

  sendRequestQuote() {
    this.devisObj = {
      requestQuoteCourse: this.courseObj._id,
      type: 'requestQuote',
      userId: this.decoded.id,
      firstName: this.decoded.firstName,
      lastName: this.decoded.lastName,
      tel: this.decoded.tel,
      email: this.decoded.email,
    }
    this.dService.addDoc(this.devisObj).subscribe(
      (response) => {
        console.log("here response after send quoterequest from BE", response);
      }
    );
    console.log("here request", this.devisObj);
    // Afficher l'alerte SweetAlert2
    Swal.fire({
      icon: 'success',
      title: 'Demande Devis envoyé !',
      text: 'Consultez votre dashboard.',
      confirmButtonText: 'OK',
      customClass: {
        confirmButton: 'btn btn-primary'
      },
      buttonsStyling: false  // <== pour que les classes Bootstrap s’appliquent
    });
    this.closeFormQuote();
  }
}
