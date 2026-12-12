# TravelBlog — Full-Stack Travel Stories & AI Trip Planner

A full-stack web application where travelers can share itineraries, discover destinations, bookmark favorite stories, engage via comments and emoji reactions, and generate personalized travel plans using an AI-powered assistant.

---

## Table of Contents

- [Project Overview](#project-overview)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [Testing & Code Coverage (≥ 80%)](#testing--code-coverage--80)

---

## Project Overview

### Core Features
- **Authentication & Security:** Stateless user registration and login using **JWT (JSON Web Tokens)**, BCrypt password hashing, and role-based route/endpoint protection.
- **Blog CRUD & Discovery:** Create, edit, and delete travel stories with server-side keyword search, category tabs (*All*, *My Posts*, *Favorites*), sorting (*Newest* / *Most Popular*), and pagination.
- **Community Interactions:** Bookmark favorite posts, toggle emoji reactions, and post or delete comments with author-level authorization checks.
- **AI Travel Planner:** Authenticated trip-planning assistant generating structured itineraries based on user preferences.
- **Database Migrations:** Version-controlled relational schema managed via **Flyway**.

---

## System Architecture

The application follows a three-tier client-server architecture separating the React single-page application from the Spring Boot REST API and MySQL database:

```mermaid
flowchart LR
    Client["Browser (User)"]
    Frontend["Frontend\nReact + TypeScript + Vite\n(localhost:5173)"]
    Backend["Backend\nSpring Boot REST API\n(localhost:8080/api/v1)"]
    DB[("MySQL 8 Database\ntravel_blog_db")]
    AI["External AI Provider API"]

    Client -->|HTTP| Frontend
    Frontend -->|Axios + JWT Bearer| Backend
    Backend -->|Spring Data JPA / Flyway| DB
    Backend -->|REST Client| AI
```

### Repository Structure
```text
├── backend/                  # Spring Boot REST API, Flyway migrations, JUnit/Testcontainers
├── frontend/                 # React + TypeScript SPA, Vitest & React Testing Library
└── README.md                 # Project documentation
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide Icons |
| **Backend** | Java 21, Spring Boot, Spring Security (JWT), Spring Data JPA / Hibernate, Flyway, Swagger/OpenAPI |
| **Database** | MySQL 8.0 |
| **Testing** | Backend: JUnit 5, Mockito, Testcontainers, JaCoCo · Frontend: Vitest, React Testing Library, jsdom |

---

## Prerequisites

Ensure the following tools are installed on your machine:

- **Java Development Kit (JDK) 21+** — required for running and building the Spring Boot backend
- **Node.js 20+ & npm 10+** — required for running and building the React frontend
- **MySQL 8.0+** — local database instance for development
- **Docker** (`v24+`) — required only when running **Testcontainers** integration tests in the backend

---

## Local Development Setup

### 1. Clone the Repository
```bash
git clone [https://github.com/Preslava-7/travel-blog-app.git](https://github.com/Preslava-7/travel-blog-app.git)
cd travel-blog-app
```

### 2. Configure the Database
1. Start your local **MySQL** server on `localhost:3306`.
2. Create an empty database named `travel_blog_db` (Flyway automatically creates all tables and applies schema migrations when the backend starts).

### 3. Start the Backend (`http://localhost:8080`)
Configure the required environment variables (see [Environment Variables](#environment-variables)) in your IDE or shell, then run:

```bash
cd backend

# Linux / macOS
./mvnw spring-boot:run

# Windows PowerShell
.\mvnw.cmd spring-boot:run
```
- **API Base URL:** `http://localhost:8080/api/v1`
- **Swagger UI:** `http://localhost:8080/swagger-ui.html`

### 4. Start the Frontend (`http://localhost:5173`)
In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```
- **Web App URL:** `http://localhost:5173`

---

## Environment Variables

Configure these variables in your IDE or shell environment before starting the services:

| Variable | Scope | Required | Example Value | Description |
| :--- | :--- | :---: | :--- | :--- |
| `SPRING_DATASOURCE_URL` | Backend | Yes | `jdbc:mysql://localhost:3306/travel_blog_db?useSSL=false&allowPublicKeyRetrieval=true` | JDBC connection URL for MySQL |
| `SPRING_DATASOURCE_USERNAME` | Backend | Yes | `root` | Database user |
| `SPRING_DATASOURCE_PASSWORD` | Backend | Yes | `root_secret_pass` | Database password |
| `JWT_SECRET` | Backend | Yes | `dGhpc0lzQVNlY3VyZTI1NkJpdEpXVFNlY3JldEtleUZvckRldg==` | Base64-encoded 256-bit secret key for signing JWT tokens |
| `JWT_EXPIRATION_MS` | Backend | No | `86400000` | JWT validity duration in milliseconds (default: 24h) |
| `AI_API_KEY` | Backend | Yes | `sk-proj-xxxxxxxxxxxxxxxxxxxx` | API key for the external AI travel planner service |
| `CORS_ALLOWED_ORIGINS` | Backend | Yes | `http://localhost:5173` | Comma-separated allowed frontend origins |
| `SERVER_PORT` | Backend | No | `8080` | Port exposed by the Spring Boot server |
| `VITE_API_BASE_URL` | Frontend | Yes | `http://localhost:8080/api/v1` | Base URL used by Axios to reach the backend REST API |

---

## Testing & Code Coverage (≥ 80%)

Both backend and frontend suites target **at least 80% line and branch coverage**.

### Backend (JUnit 5 + Testcontainers + JaCoCo)

> **Note:** Docker must be running locally so **Testcontainers** can spin up ephemeral MySQL containers during integration tests.

```bash
cd backend

# Run all unit and Testcontainers integration tests
./mvnw test

# Run tests, verify >= 80% coverage threshold, and generate JaCoCo HTML report
./mvnw verify
```
- **Coverage Report:** `backend/target/site/jacoco/index.html`

---

### Frontend (Vitest + React Testing Library)

```bash
cd frontend

# Run all unit and component tests once
npm test

# Run tests in interactive watch mode
npx vitest

# Generate code coverage report (target >= 80%)
npx vitest run --coverage
```
- **Coverage Report:** `frontend/coverage/index.html`