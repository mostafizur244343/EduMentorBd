# EduMentorBD — what was fixed (24 Nov 2026)

Fresh re-check + fixes on the shipped source. Verified with .NET 10 SDK (10.0.404).

## Build status (verified)
- `dotnet build EduMentorBD.slnx` → **0 errors, 0 warnings**
- React frontend (`edumentor-react`): `npm run build` (tsc + vite) → **OK**
- Angular tutorial (`nomans-tutorial`): `ng build` → **OK**
- No known-vulnerable NuGet packages remain (`dotnet list package --vulnerable` clean).

## What was wrong & fixed
1. Old build logs (Feb 2026) showed errors, but the shipped source already
   contained the fixes (GuardianPhone / Institute renames). No Department.Groups
   fix was needed — the DepartmentMenu view never used Groups.
2. 241 C# warnings fixed (null-reference CS8600/8601/8602/8603/8604/8618/8625,
   CS8620, CS0108). Highlights:
   - DTO/entity non-nullable properties now have initializers (`= string.Empty`,
     `= new()`, `= null!` where EF populates them).
   - Real null checks added in controllers (return NotFound/Unauthorized instead
     of throwing NullReferenceException).
   - `Student.DepartmentId` duplicate removed (base `ApplicationUser` already has it).
   - `IExamRepository.GetExamWithQuestionsAsync` now returns `Task<Exam?>`.
   - Collection navigations (`Course.Enrollments`, `Exam.Questions`,
     `ExamAttempt.Details`) are non-nullable, matching EF guarantees.
3. NuGet packages upgraded to patched versions:
   - AutoMapper 12.0.1 → **15.1.4** (fixes 3 high-severity DoS advisories;
     `AddAutoMapper(typeof(...))` replaced with `AddAutoMapper(cfg => cfg.AddProfile<...>())`).
   - Microsoft.* 10.0.1 → **10.0.15** (EF Core, Identity, SignalR, OpenApi, JwtBearer).
   - Microsoft.OpenApi 2.7.5 → **2.13.0**.
   - Removed ancient `Microsoft.AspNetCore.Http 2.3.0` / `Identity 2.3.1` and
     misplaced Swashbuckle references (framework now provides these).
4. Angular tutorial: `npm install` failed on a peer-dependency conflict
   (ng2-charts wants @angular/cdk >= 17, npm picked v22). Added
   `"@angular/cdk": "^18.2.0"` to devDependencies — plain `npm install` now works.

## Before running
- `appsettings.json` still points to the author's machine
  (`NOMANLAPTOP\SQLEXPRESS`, database `EduMentor`). **Change
  `DefaultConnection` to your own SQL Server** and make sure SQL Server is
  running — the app seeds roles at startup and needs the database to start.
- Backend: `dotnet restore` then `dotnet run` (needs .NET 10 SDK + SQL Server).
- React: `cd edumentor-react && npm install && npm run build`.
- Angular tutorial: `cd nomans-tutorial && npm install && npm run build`.

## Notes / not changed
- `wwwroot/Uploads` (uploaded content) kept as-is.
- Strict AutoMapper validation (`AssertConfigurationIsValid`) still reports
  22 DTO→Entity "create" maps as incomplete — expected: those DTOs only carry
  a subset of fields and the controllers set the rest. Runtime mapping was
  verified and works.
- React bundle is 968 kB JS (Vite suggests code-splitting); cosmetic only.
- The app WAS run end-to-end here (2026-11-24): SQL Server 2022 installed on
  this machine, EduMentor DB created via migrations (41 tables), backend on
  :5027 + Angular frontend on :4200, headless-Chromium review of 14 pages
  (home, courses, login, register, forgot-password, certificate verify,
  privacy, terms, student dashboard/profile/my-courses/exams/orders) — all
  render; login as test@student.com / Test@1234 works with JWT.

## JWT auth-scheme fix (found by the end-to-end review, 2026-11-24)
- Bug: `GET /api/students/profile` returned 401 for a valid logged-in student
  token, which logged the user out of every student page afterwards. Cause:
  the backend's default auth scheme is a "Smart" cookie-or-bearer policy
  scheme, and `StudentsController` (like `Chat`, `LiveClass`,
  `LiveClassAttendance`, `Payments`, `Uploads`) used plain `[Authorize]`
  without naming the JWT bearer scheme, so Bearer tokens were never
  validated there. Controllers that named the scheme explicitly
  (`ProfileController`, `CoursesController`, `DashboardController`) worked.
- Fix: added `AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme`
  to every `[Authorize]` in `StudentsController`, `ChatController`,
  `LiveClassController`, `LiveClassAttendanceController`, `PaymentsController`
  and `UploadsController` (+ the `JwtBearer` using). Verified: profile now
  returns 200 and the student pages stay logged in. Same fix applied to the
  React copy's backend (`build-check` tree).
- Frontend safety net: the Angular profile page now falls back to the
  `/profile/student` endpoints on 401 as well as 404
  (`student-profile.component.ts`).
