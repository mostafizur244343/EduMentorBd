import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth.guard';
import { StudentLayoutComponent } from './layouts/student-layout/student-layout.component';
import { TeacherLayoutComponent } from './layouts/teacher-layout/teacher-layout.component';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';
import { HomeComponent } from './features/public/home/home.component';
import { CoursesComponent } from './features/public/courses/courses.component';
import { CourseDetailsComponent } from './features/public/course-details/course-details.component';
import { RegisterComponent } from './features/public/register/register.component';
import { LoginComponent } from './features/public/login/login.component';
import { ForgotPasswordComponent } from './features/public/forgot-password/forgot-password.component';
import { TermsComponent } from './features/public/terms/terms.component';
import { PrivacyComponent } from './features/public/privacy/privacy.component';
import { CertificateVerifyComponent } from './features/public/certificate-verify/certificate-verify.component';
import { StudentDashboardComponent } from './features/student/student-dashboard/student-dashboard.component';
import { StudentProfileComponent } from './features/student/student-profile/student-profile.component';
import { MyCoursesComponent } from './features/student/my-courses/my-courses.component';
import { OrderHistoryComponent } from './features/student/order-history/order-history.component';
import { ExamListComponent } from './features/student/exam-list/exam-list.component';
import { QuizPlayerComponent } from './features/student/quiz-player/quiz-player.component';
import { ExamResultComponent } from './features/student/exam-result/exam-result.component';
import { CoursePlayerComponent } from './features/student/course-player/course-player.component';
import { PaymentComponent } from './features/student/payment/payment.component';
import { TeacherDashboardComponent } from './features/teacher/teacher-dashboard/teacher-dashboard.component';
import { TeacherCoursesComponent } from './features/teacher/teacher-courses/teacher-courses.component';
import { CourseManagerComponent } from './features/teacher/course-manager/course-manager.component';
import { CreateCourseComponent } from './features/teacher/create-course/create-course.component';
import { TeacherStudentsComponent } from './features/teacher/teacher-students/teacher-students.component';
import { TeacherExamsComponent } from './features/teacher/teacher-exams/teacher-exams.component';
import { TeacherProfileComponent } from './features/teacher/teacher-profile/teacher-profile.component';
import { AdminDashboardComponent } from './features/admin/admin-dashboard/admin-dashboard.component';
import { CourseApprovalsComponent } from './features/admin/course-approvals/course-approvals.component';
import { AdminRevenueComponent } from './features/admin/admin-revenue/admin-revenue.component';
import { UserManagementComponent } from './features/admin/user-management/user-management.component';
import { AdminOrdersComponent } from './features/admin/admin-orders/admin-orders.component';
import { AdminMessagesComponent } from './features/admin/admin-messages/admin-messages.component';

export const routes: Routes = [
  // Public routes
  { path: '', component: HomeComponent },
  { path: 'courses', component: CoursesComponent },
  { path: 'courses/:id', component: CourseDetailsComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'terms', component: TermsComponent },
  { path: 'privacy', component: PrivacyComponent },
  { path: 'verify-certificate', component: CertificateVerifyComponent },

  // Student routes
  {
    path: 'student',
    component: StudentLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'Student' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: StudentDashboardComponent },
      { path: 'profile', component: StudentProfileComponent },
      { path: 'my-courses', component: MyCoursesComponent },
      { path: 'my-orders', component: OrderHistoryComponent },
      { path: 'exams', component: ExamListComponent },
      { path: 'quiz/:examId', component: QuizPlayerComponent },
      { path: 'exam-result/:attemptId', component: ExamResultComponent },
      { path: 'learn/:id', component: CoursePlayerComponent },
      { path: 'payment/:id', component: PaymentComponent },
    ],
  },

  // Teacher routes
  {
    path: 'teacher',
    component: TeacherLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'Teacher' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: TeacherDashboardComponent },
      { path: 'courses', component: TeacherCoursesComponent },
      { path: 'manage-course/:id', component: CourseManagerComponent },
      { path: 'create', component: CreateCourseComponent },
      { path: 'students', component: TeacherStudentsComponent },
      { path: 'students/:courseId', component: TeacherStudentsComponent },
      { path: 'exams', component: TeacherExamsComponent },
      { path: 'exams/:courseId', component: TeacherExamsComponent },
      { path: 'profile', component: TeacherProfileComponent },
    ],
  },

  // Admin routes
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'Admin' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'approvals', component: CourseApprovalsComponent },
      { path: 'revenue', component: AdminRevenueComponent },
      { path: 'students', component: UserManagementComponent },
      { path: 'teachers', component: UserManagementComponent },
      { path: 'orders', component: AdminOrdersComponent },
      { path: 'messages', component: AdminMessagesComponent },
    ],
  },

  // Fallback
  { path: '**', redirectTo: '' },
];
