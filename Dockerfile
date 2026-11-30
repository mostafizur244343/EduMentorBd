# Use the SDK image to build and publish the app (.NET 10)
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy all project files first to restore dependencies (leverages Docker cache)
COPY ["EduMentorBD/EduMentorBD.csproj", "EduMentorBD/"]
COPY ["EduMentorBD.Application/EduMentorBD.Application.csproj", "EduMentorBD.Application/"]
COPY ["EduMentorBD.Domain/EduMentorBD.Domain.csproj", "EduMentorBD.Domain/"]
COPY ["EduMentorBD.Infrastructure/EduMentorBD.Infrastructure.csproj", "EduMentorBD.Infrastructure/"]

RUN dotnet restore "EduMentorBD/EduMentorBD.csproj"

# Copy the rest of the source code
COPY . .

# Build and publish the release
WORKDIR "/src/EduMentorBD"
RUN dotnet publish "EduMentorBD.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Use the ASP.NET runtime image for final execution
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

# Expose port 8080 (Render routes to the PORT env var, set to 8080 in render.yaml)
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

ENTRYPOINT ["dotnet", "EduMentorBD.dll"]
