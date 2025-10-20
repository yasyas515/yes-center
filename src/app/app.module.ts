import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { HomeComponent } from './components/home/home.component';
import { SignupComponent } from './components/signup/signup.component';
import { LoginComponent } from './components/login/login.component';
import { AddFormationComponent } from './components/add-formation/add-formation.component';
import { ProfileComponent } from './components/profile/profile.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { AdminComponent } from './components/admin/admin.component';
import { DashboardClientComponent } from './components/dashboard-client/dashboard-client.component';
import { DashboardComptableComponent } from './components/dashboard-comptable/dashboard-comptable.component';
import { CoursesComponent } from './components/courses/courses.component';
import { CourseInfoComponent } from './components/course-info/course-info.component';
import { BlogComponent } from './components/blog/blog.component';
import { EventsComponent } from './components/events/events.component';
import { AboutUsComponent } from './components/about-us/about-us.component';
import { SliderComponent } from './components/slider/slider.component';
import { CoursesCategoryComponent } from './components/courses-category/courses-category.component';
import { ServicesComponent } from './components/services/services.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CoursesTableComponent } from './components/courses-table/courses-table.component';
import { UsersTableComponent } from './components/users-table/users-table.component';
import { FacturesTabComponent } from './components/factures-tab/factures-tab.component';
import { DevisTabComponent } from './components/devis-tab/devis-tab.component';
import { DemandesDevisComponent } from './components/demandes-devis/demandes-devis.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { CourseComponent } from './components/course/course.component';
import { FactureComponent } from './components/facture/facture.component';
import { DevisComponent } from './components/devis/devis.component';
import { AuthInterceptor } from './services/auth.interceptor';
import { AccessDeniedComponent } from './components/access-denied/access-denied.component';
import { NgChartsModule } from 'ng2-charts';
import { DashboardStatsComponent } from './components/dashboard-stats/dashboard-stats.component';
import { CartComponent } from './components/cart/cart.component';
import { EditCourseComponent } from './components/edit-course/edit-course.component';


@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    FooterComponent,
    HomeComponent,
    SignupComponent,
    LoginComponent,
    AddFormationComponent,
    ProfileComponent,
    NotFoundComponent,
    AdminComponent,
    DashboardClientComponent,
    DashboardComptableComponent,
    CoursesComponent,
    CourseInfoComponent,
    BlogComponent,
    EventsComponent,
    AboutUsComponent,
    SliderComponent,
    CoursesCategoryComponent,
    ServicesComponent,
    CoursesTableComponent,
    UsersTableComponent,
    FacturesTabComponent,
    DevisTabComponent,
    DemandesDevisComponent,
    FactureComponent,
    DevisComponent,
    CourseComponent,
    AccessDeniedComponent,
    DashboardStatsComponent,
    CartComponent,
    EditCourseComponent,

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    NgChartsModule

  ],
  providers: [{
    provide: HTTP_INTERCEPTORS,
    useClass: AuthInterceptor,
    multi: true
  }],
  bootstrap: [AppComponent]
})
export class AppModule { }
