# EduMentorBD Angular — Build Spec (READ FIRST)

You are building feature components for the new Angular frontend at
`/home/hatch/workspace/edumentor/angular-copy/EduMentorBD/edumentor-angular`.
The React app at `/home/hatch/workspace/edumentor/build-check/EduMentorBD/edumentor-react/src`
(READ-ONLY) is the behavior spec — mirror it page by page. Do NOT modify the
React app, the backend, or anything outside `edumentor-angular/`.

## Stack
- Angular (latest CLI, standalone components, no NgModules). TypeScript strict.
- Tailwind CSS v4 (`@import "tailwindcss"` in src/styles.css) + the custom
  classes from the React index.css (btn-primary, glass-card, nav-link, etc.).
- HttpClient + RxJS. Template-driven forms (FormsModule) or reactive forms —
  pick per page, keep it simple. Use `inject()` for DI.
- Icons: `lucide-angular` (same icon names as lucide-react in the React app).
- Toasts: `ToastService` in core (showSuccess/showError) — no external lib.

## Core (already written — import, do not rewrite)
- `src/environments/environment.ts` — `apiUrl: '/api'` (proxy handles the rest).
- `src/app/core/models.ts` — ALL shared interfaces (User, Course, Category,
  PublicStats, Exam, Question, EnrolledCourse, dashboards, Order, Certificate,
  ForumQuestion/Answer, Review, etc.). Import types from here; do NOT redefine
  them in your components.
- `src/app/core/auth.service.ts` — `AuthService`: login(), logout(),
  currentUser (signal), hasRole(), isLoggedIn(), decodeToken(). JWT decoded
  from localStorage key `token`; role claim
  `http://schemas.microsoft.com/ws/2008/06/identity/claims/role` or `role`.
- `src/app/core/auth.interceptor.ts` — adds `Authorization: Bearer <token>`;
  on 401 removes the token.
- `src/app/core/auth.guard.ts` — `authGuard` (logged in) and `roleGuard`
  (route data `{ role: 'Student' | 'Teacher' | 'Admin' }`).
- `src/app/core/toast.service.ts` — ToastService + toast UI in AppComponent.
- `src/app/core/services/*.service.ts` — one service per API area:
  auth, course, exam, student, teacher, admin, order, certificate, review,
  forum, contact, payment. All return Observables. Use them — do NOT call
  HttpClient directly from components (except the auth service itself).
- `src/app/core/utils.ts` — `getThumbnailUrl(url?)`: relative backend paths
  (e.g. `Uploads/x.jpg`) are prefixed with `http://localhost:5027`; empty →
  `https://via.placeholder.com/400x225?text=No+Thumbnail`.
- `src/app/shared/navbar/`, `footer/`, `course-card/`, `sidebar/` — already
  written. Layouts `student-layout`, `teacher-layout`, `admin-layout` already
  written (sidebar + router-outlet).
- `src/app/app.routes.ts` — route table (already written). Do NOT edit it.
  Your components MUST live at the exact paths the routes reference.

## Routes (mirror React App.tsx)
- `` (public home), `courses`, `courses/:id`, `register`, `login`,
  `forgot-password`, `terms`, `privacy`, `verify-certificate`
- `student/` (role Student, StudentLayout): `dashboard`, `profile`,
  `my-courses`, `my-orders`, `exams`, `quiz/:examId`, `exam-result/:attemptId`,
  `learn/:id`, `payment/:id` (NEW — see Payment note below)
- `teacher/` (role Teacher, TeacherLayout): `dashboard`, `courses`,
  `manage-course/:id`, `create`, `students`, `students/:courseId`, `exams`,
  `exams/:courseId`, `profile` (simple profile page — React had a placeholder;
  build a real one from teacher profile endpoints)
- `admin/` (role Admin, AdminLayout): `dashboard`, `approvals`, `revenue`,
  `students`, `teachers`, `orders`, `messages`
- `**` → redirect `/`

## API endpoints (verified against backend controllers — use EXACTLY these)
- Auth: POST /auth/login {email,password} → {token,...}; POST /auth/register
  {fullName,userIdentifier,password,role:'Student'|'Teacher'};
  POST /auth/send-otp with a RAW JSON STRING body `"identifier"` →
  {message,userId,debugOtp}; POST /auth/reset-password
  {userId,otp,newPassword}; POST /auth/change-password.
- Courses: GET /courses, GET /courses/{id}, GET /courses/categories,
  GET /courses/departments, GET /courses/my-courses (teacher),
  GET /courses/admin-all, POST /courses (multipart FormData),
  PUT /courses/{id}, DELETE /courses/{id}, PUT /courses/{id}/publish,
  POST /courses/{id}/approve, GET /courses/pending.
- Dashboard: GET /dashboard/public-stats, /dashboard/student,
  /dashboard/teacher, /dashboard/admin.
- Enrollments: POST /enrollments/enroll {courseId}, GET /enrollments/my-courses,
  GET /enrollments/course/{courseId}/students.
- CourseLearning: GET /courselearning/curriculum/{courseId},
  GET /courselearning/progress/{courseId} → number[] completed lesson ids,
  POST /courselearning/progress {lessonId,isCompleted}.
- CourseContent: GET /coursecontent/lessons/course/{courseId},
  POST /coursecontent/section {courseId,title,orderIndex},
  PUT /coursecontent/section/{id}, DELETE /coursecontent/section/{id},
  POST /coursecontent/lesson, PUT /coursecontent/lesson/{id},
  DELETE /coursecontent/lesson/{id}.
- Exams: GET /exams/course/{courseId}, GET /exams/{id},
  GET /exams/history, GET /exams/review/{attemptId}, POST /exams/submit,
  POST /exams, PUT /exams/{id}, GET /exams/{courseId}/submissions,
  GET /exams/{examId}/results, GET /exams/my-attempts.
- Students: GET /students/profile, PUT /students/update-profile.
  Profile: GET /profile/student, PUT /profile/student,
  GET /profile/teacher, PUT /profile/teacher.
- TeacherDashboard: GET /teacherdashboard.
- AdminUsers: GET /adminusers/students, /adminusers/teachers,
  /adminusers/staff, POST /adminusers/toggle-status/{id},
  POST /adminusers/verify-teacher/{id}.
- Order: GET /order/my-orders, GET /order/all,
  POST /order/purchase {courseId,senderNumber,transactionId,paymentMethod},
  POST /order/approve {orderId,isApproved,statusReason}.
- Payments: POST /payments {courseId,...} (see Payment note).
- Revenue: GET /revenue/stats, /revenue/chart-data, /revenue/course-breakdown.
- Certificates: GET /certificates/my-certificates, GET /certificates/{id},
  GET /certificates/verify/{token}.
- Review: POST /review/submit {courseId,rating,comment},
  GET /review/course/{courseId}.
- Forum: GET /forum/course/{courseId}, POST /forum/ask
  {courseId,lessonId,content}, POST /forum/answer {questionId,content}.
- Contact: POST /contact/send, GET /contact, PUT /contact/{id}/read,
  DELETE /contact/{id}.

## API gaps (React was wrong — Angular uses the CORRECT backend path)
- Certificates "my": React called `/Certificates/my` → backend is
  `GET /certificates/my-certificates`. Use the backend path.
- Certificate verify: React called `/Certificate/verify/{id}` (singular) →
  backend is `GET /certificates/verify/{token}`. Use the backend path.
- Forgot password: React called `/auth/request-otp` (does not exist) →
  backend is `POST /auth/send-otp` with a RAW JSON STRING body.
- Forum lesson questions: React called `/Forum/lesson/{lessonId}?courseId=`
  (does not exist) → backend is `GET /forum/course/{courseId}`. Fetch course
  questions; if the response has lessonId, filter client-side, else show all.
- Payment page: React navigated to `/student/payment/:id` but NO such route
  existed (dead link → fell back home). Angular ADDS this page (see below).

## Payment page (NEW, real backend flow)
- Route `student/payment/:id` (Student role). Load the course
  (CourseService.getCourseById). Show course summary + a form for manual
  mobile-banking payment: paymentMethod (bKash/Nagad/Rocket), senderNumber,
  transactionId. Submit → POST /order/purchase
  {courseId, senderNumber, transactionId, paymentMethod}. On success show
  "order submitted, waiting for admin approval" and navigate to
  /student/my-orders. On "already enrolled" / duplicate-pending errors, show
  the backend message. This matches how the backend purchase flow works
  (admin approves the order, then enrollment is created).

## Design (mirror React)
- Font Outfit (Google Fonts link in index.html). Primary indigo #4f46e5,
  emerald #059669 accents, slate text. Light theme, white cards, rounded-2xl/3xl.
- Navbar: fixed top, white/95 blur, logo GraduationCap in emerald box +
  "EduMentorBD", links Home/Courses, Dashboard button + Logout when logged in,
  Log in/Register when not.
- Footer: dark slate-900, 4 columns (brand, Quick Links, Support, Contact:
  Mirpur-10 Dhaka, +880 1601-929244, support@edumentorbd.com), bottom bar
  © year EduMentorBD + Terms/Privacy/Cookies links.
- CourseCard: thumbnail (getThumbnailUrl), category badge, title, teacher
  avatar initial + name, enrollment count, rating, price ৳, "See Details" link.
- Sidebar (dashboard layouts): white, logo, user card (initial + username +
  role), nav items with icons + active state (indigo-50), Sign Out at bottom.
- Dashboards: stat cards row + tables/lists as in the React pages. Keep the
  React page structure (sections, headings, empty states, loading spinners).

## Rules
- Standalone components only. Each component = own folder with
  `<name>.component.ts` + `.html` (+ tiny `.css` only if needed).
  Use `templateUrl` + `styleUrl` (separate files, not inline templates).
- Do NOT edit app.routes.ts, core services, models, guards, layouts, or
  shared components. Do NOT add dependencies (no new npm packages) without
  asking the coordinator.
- No `any` leaking into service calls — use the typed models. If a backend
  response field is unknown, use the model as written and access extra fields
  via a local interface in your component.
- `ng build` must pass. If your component has a type error, fix it — do not
  silence with `@ts-ignore` or `// @ts-nocheck`.
- Do NOT run `ng build` yourself (the coordinator verifies centrally — builds
  would race with other agents). Do run `npx tsc --noEmit -p tsconfig.app.json`
  if you want a quick local type check (read-only, no build output).
- Report back: files you created, any React behavior you could not reproduce
  and why, and any endpoint that returned something unexpected (you cannot
  call the backend — the backend is not running here — so note assumptions).
