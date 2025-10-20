import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { SignupComponent } from './components/signup/signup.component';
import { AddFormationComponent } from './components/add-formation/add-formation.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { ProfileComponent } from './components/profile/profile.component';
import { LoginComponent } from './components/login/login.component';
import { CoursesComponent } from './components/courses/courses.component';
import { DashboardClientComponent } from './components/dashboard-client/dashboard-client.component';
import { DashboardComptableComponent } from './components/dashboard-comptable/dashboard-comptable.component';
import { AdminComponent } from './components/admin/admin.component';
import { CourseInfoComponent } from './components/course-info/course-info.component';
import { DevisComponent } from './components/devis/devis.component';
import { FactureComponent } from './components/facture/facture.component';
import { AccessDeniedComponent } from './components/access-denied/access-denied.component';
import { AuthGuard } from './services/auth.guard';
import { RoleGuard } from './guards/role.guard';
import { DashboardStatsComponent } from './components/dashboard-stats/dashboard-stats.component';
import { EditCourseComponent } from './components/edit-course/edit-course.component';


const routes: Routes = [
  { path: "", component: HomeComponent },
  { path: "signup", component: SignupComponent },
  { path: "signupAgent", component: SignupComponent },
  { path: "signupAdmin", component: SignupComponent },
  { path: "login", component: LoginComponent },
  { path: "addFormation", component: AddFormationComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['admin'] } },
  { path: "profile", component: ProfileComponent, canActivate: [AuthGuard] },
  { path: "dashboardClient", component: DashboardClientComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['client'] } },
  { path: "dashboardComptable", component: DashboardComptableComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['agent'] } },
  { path: "admin", component: AdminComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['admin'] } },
  { path: "courses", component: CoursesComponent },
  { path: "addQuote", component: DevisComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['agent'] } },
  { path: "addToQuote/:id", component: DevisComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['agent'] } },
  { path: "addFacture", component: FactureComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['agent'] } },
  { path: "deniedAccess", component: AccessDeniedComponent },
  { path: "addToFacture/:id", component: FactureComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['agent'] } },
  { path: "addFromCart", component: FactureComponent, canActivate: [AuthGuard] },
  { path: "courseInfo/:id", component: CourseInfoComponent },
  { path: "editCourse/:id", component: EditCourseComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['admin'] } },
  { path: "dashboardStats", component: DashboardStatsComponent },
  { path: "**", component: NotFoundComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
