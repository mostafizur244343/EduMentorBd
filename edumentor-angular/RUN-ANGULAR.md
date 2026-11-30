# EduMentorBD — Angular Frontend: How to Run

This copy of EduMentorBD keeps the **same .NET 10 / C# backend** and replaces the
React frontend with a **fully Angular** frontend (`edumentor-angular/`).

## What you need

- **Node.js 20+** (this app was built with Node 24) and npm
- **.NET 10 SDK** (backend)
- **SQL Server** (Developer edition is free) with the `EduMentor` database
  (see "Database" below)

## 1. Database (SQL Server)

```powershell
# From the solution folder (EduMentorBD/), apply all EF Core migrations:
dotnet ef database update --project EduMentorBD.Infrastructure --startup-project EduMentorBD
```

Connection string lives in `EduMentorBD/appsettings.json`
(`ConnectionStrings:DefaultConnection`). Point it at your SQL Server instance,
e.g. `Server=localhost;Database=EduMentor;User Id=sa;Password=<your-password>;TrustServerCertificate=True`.
On first start the app seeds the roles (Student / Teacher / Admin) automatically.

## 2. Backend (Visual Studio)

1. Open `EduMentorBD.slnx` in **Visual Studio 2022+**.
2. Set `EduMentorBD` as the startup project and press **F5 / Run**.
3. The API runs on **http://localhost:5027** (see
   `EduMentorBD/Properties/launchSettings.json`). CORS already allows
   `http://localhost:4200`.

## 3. Frontend (VS Code)

```bash
cd edumentor-angular
npm install        # first time only
npm start          # = ng serve, uses proxy.conf.json
```

Open **http://localhost:4200** in the browser. API calls to `/api/*` are
proxied to `http://localhost:5027` (see `proxy.conf.json`), so no CORS
configuration is needed while developing.

Production build:

```bash
npm run build      # output in dist/edumentor-angular/
```

## Notes

- Auth is JWT: the token is stored in `localStorage` under the key `token`
  and attached as `Authorization: Bearer <token>` by an HTTP interceptor.
- The Angular app fixes five API calls that were wrong in the React app
  (certificate verify/my-certificates, forgot-password OTP, forum lesson
  questions) and adds the missing **Payment page**
  (`/student/payment/:courseId` — manual bKash/Nagad/Rocket, admin approves).
- The old React frontend lives in the React copy of this project
  (`EduMentorBD-fixed.zip`); the Angular tutorial project
  (`nomans-tutorial/`) is unchanged.
