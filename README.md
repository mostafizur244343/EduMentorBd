# EduMentorBD

Course management platform — .NET 10 Web API + SQL Server backend with two
frontends: a brand-new Angular 22 app (`edumentor-angular`, 31 pages) and the
original React app (`edumentor-react`).

## Hosting (free tier, same setup as IPCS)

| Piece | Host | Source |
| --- | --- | --- |
| Angular frontend | Vercel | `edumentor-angular/` (project root directory) |
| .NET 10 API | Render (free tier, Docker) | `Dockerfile` + `render.yaml` |
| SQL Server database | Somee (free plan) | EF Core migrations in `EduMentorBD.Infrastructure/Migrations` |

## Local development

```bash
# API (needs local SQL Server, database `EduMentor`)
dotnet run --project EduMentorBD

# Angular frontend (http://localhost:4200, proxies /api to :5027)
cd edumentor-angular && npm install && npm start
```

Copy `EduMentorBD/appsettings.example.json` to `EduMentorBD/appsettings.json`
and fill in your local connection string and JWT key. Never commit the real
`appsettings.json`.

## Production configuration (Render environment variables)

| Variable | Value |
| --- | --- |
| `ConnectionStrings__DefaultConnection` | Somee SQL Server connection string |
| `JwtSettings__Key` | Strong random key (64+ chars) |
| `JwtSettings__Issuer` / `JwtSettings__Audience` | Render API URL |
| `AllowedOrigins` | Vercel frontend URL, e.g. `https://edumentorbd.vercel.app` (semicolon-separated list) |
| `PORT` | `8080` |

The API runs EF Core migrations automatically at startup
(`Database.MigrateAsync()` in `Program.cs`) and seeds the `Admin`, `Teacher`
and `Student` roles plus the standard course categories/departments.

## Test account (local DB only)

- Student: `test@student.com` / `Test@1234`

## Notes

- `nomans-tutorial/` (the original tutorial scaffold) is intentionally not in
  this repo.
- `wwwroot/Uploads/` holds user-uploaded course files and is not versioned.
