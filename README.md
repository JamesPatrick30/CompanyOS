# CompanyOS

**One platform. Every business operation. Connected.**

CompanyOS is an enterprise-oriented business management platform designed to help small and medium-sized enterprises (SMEs) centralize their daily operations, manage teams, organize workflows, and streamline internal communication through a unified system.

Instead of relying on multiple disconnected tools, CompanyOS brings essential business operations into one centralized workspace.

---

## Overview

Managing a growing business often means dealing with scattered information, disconnected applications, inefficient workflows, and complicated team coordination.

CompanyOS aims to solve these challenges by providing a centralized platform where organizations can manage their people, operations, internal processes, and support requests.

Built with scalability, maintainability, and multi-tenancy in mind, CompanyOS is designed to support multiple organizations within a shared application infrastructure while keeping their data logically isolated.

## Key Objectives

- **Centralized Management:** Bring essential business operations into one platform.
- **Organization Isolation:** Ensure each organization has access only to its own resources and data.
- **Flexible Access Control:** Allow organizations to define roles and permissions based on their operational requirements.
- **Workflow Management:** Streamline internal processes and improve team collaboration.
- **Scalable Architecture:** Establish a foundation that can support growing organizations and increasing workloads.
- **Maintainable Codebase:** Follow modular architecture and established software engineering practices.

---

## Core Features

CompanyOS is being developed around the following functional modules.

### 1. Organization Management

Manage organizations and their operational environments.

- Organization registration and onboarding.
- Organization profile and settings.
- Organization-specific configurations.
- Multi-tenant data isolation.
- Organization membership management.

### 2. User Management

Provide organizations with centralized user administration.

- User registration and authentication.
- Organization membership.
- User invitations and onboarding.
- Account management.
- User status and lifecycle management.

### 3. Role-Based Access Control

A flexible permission system that allows organizations to define their own access policies.

- Custom role creation.
- Permission assignment.
- Role-based authorization.
- Organization-specific roles.
- Fine-grained access control.

### 4. Ticket Management

A unified ticket management system for handling internal requests, issues, and support operations.

- Ticket creation and tracking.
- Ticket assignment.
- Status and priority management.
- Comments and discussions.
- Ticket categorization.
- Activity tracking.
- Ticket lifecycle management.

### 5. Dashboard and Analytics

Provide an overview of organizational activities and operational performance.

- Organization overview.
- Operational statistics.
- Ticket summaries.
- Team activity.
- Performance indicators.

### 6. Workflow and Activity Management

Establish a foundation for managing business processes and monitoring organizational activities.

- Activity tracking.
- Operational workflows.
- Status monitoring.
- Centralized activity history.

> Note: Features are part of the product scope and may not yet be implemented. See the project roadmap for development progress.

---

## Architecture

CompanyOS follows a modular monorepo architecture designed to separate application responsibilities while maintaining a shared development environment.

### Architecture Decisions

| Area            | Decision                    |
| --------------- | --------------------------- |
| Architecture    | Modular monolith            |
| Repository      | Turborepo monorepo          |
| Multi-tenancy   | Shared database and schema  |
| Access Control  | Custom RBAC                 |
| Ticket System   | Unified ticket architecture |
| Registration    | Self-registration           |
| Frontend        | Next.js                     |
| Backend         | NestJS                      |
| Database        | PostgreSQL                  |
| ORM             | Prisma                      |
| Language        | TypeScript                  |
| Package Manager | pnpm                        |

### High-Level Architecture

```text
                    CompanyOS
                        |
          +-------------+-------------+
          |                           |
      Frontend                    Backend
      Next.js                     NestJS
          |                           |
          |                      API Layer
          |                           |
          |                  +--------+--------+
          |                  |        |        |
          |               Auth   Organization  |
          |                  |        |        |
          |                  +--------+--------+
          |                           |
          |                     Business Modules
          |                           |
          |                    Prisma ORM
          |                           |
          +-------------------- PostgreSQL
```

### Multi-Tenancy Strategy

CompanyOS uses a shared-database, shared-schema multi-tenancy approach.

Multiple organizations operate within the same database infrastructure while maintaining logical data isolation.

Key principles:

- Organization-owned records must be associated with an organization.
- Every organization-scoped request must validate the user's membership.
- Database queries must enforce tenant boundaries.
- Authorization must be checked on the backend.
- Cross-tenant data access must be prevented.

This approach reduces infrastructure complexity while allowing the platform to support multiple organizations efficiently.

### Unified Ticket Architecture

CompanyOS uses a unified ticket architecture instead of maintaining separate ticket systems for different business departments.

This allows different organizational workflows to share a common ticket foundation while supporting configurable categories, priorities, statuses, assignments, and permissions.

### Custom Role Management

The platform is designed around organization-specific role management.

Rather than relying exclusively on predefined system roles, organizations can define roles and assign permissions according to their operational requirements.

---

## Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend

- Node.js
- NestJS
- TypeScript
- REST API

### Database

- PostgreSQL
- Prisma ORM

### Development Tools

- Turborepo
- pnpm
- Git
- Docker

---

## Project Structure

CompanyOS uses a Turborepo monorepo to organize applications and shared packages.

```text
companyos/
├── apps/
│   ├── web/                 # Next.js frontend
│   └── api/                 # NestJS backend
│
├── packages/
│   ├── config/              # Shared configurations
│   ├── types/               # Shared TypeScript types
│   └── ...                  # Additional shared packages
│
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.json
└── README.md
```

The structure may evolve as the application grows.

---

## Getting Started

### Prerequisites

Before running CompanyOS locally, ensure that you have installed:

- Node.js (LTS)
- pnpm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CompanyOS.git

cd CompanyOS
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

Configure the environment variables required by the frontend, backend, and database.

Example database configuration:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/companyos"
```

Keep sensitive environment variables out of version control.

### 4. Configure the Database

After configuring Prisma and the database connection, run the appropriate database migration command:

```bash
pnpm --filter <database-package> prisma migrate dev
```

Replace the package filter with the actual database package configured in the monorepo.

### 5. Start Development

```bash
pnpm dev
```

This starts the development applications configured in Turborepo.

---

## Development Guidelines

CompanyOS aims to follow production-oriented software engineering practices.

### Code Organization

- Follow modular architecture.
- Keep business logic separate from controllers.
- Use reusable components and shared packages where appropriate.
- Avoid unnecessary dependencies between modules.

### Security

- Enforce server-side authorization.
- Validate and sanitize incoming requests.
- Protect organization-specific data.
- Secure authentication and session handling.
- Never expose sensitive environment variables.
- Apply appropriate rate limiting to sensitive endpoints.

### Database

- Use Prisma migrations for schema changes.
- Define appropriate indexes and constraints.
- Use transactions for operations requiring atomicity.
- Enforce tenant isolation in data access.
- Avoid unnecessary database queries.

### Maintainability

- Use TypeScript consistently.
- Follow SOLID and DRY principles.
- Write meaningful tests.
- Maintain consistent naming conventions.
- Document important architectural decisions.

---

## Roadmap

CompanyOS is under active development.

The development roadmap is organized into the following phases:

- [ ] **Phase 1 — Foundation**
  - [ ] Monorepo configuration
  - [ ] Frontend application setup
  - [ ] Backend application setup
  - [ ] Database configuration
  - [ ] Initial project architecture

- [ ] **Phase 2 — Authentication and Organizations**
  - [ ] User registration
  - [ ] Authentication
  - [ ] Organization onboarding
  - [ ] Organization membership
  - [ ] Multi-tenant data isolation

- [ ] **Phase 3 — Authorization**
  - [ ] Custom role management
  - [ ] Permission management
  - [ ] Backend authorization guards
  - [ ] Organization-level access policies

- [ ] **Phase 4 — Core Business Modules**
  - [ ] Unified ticket management
  - [ ] Ticket assignment and tracking
  - [ ] Comments and activity history
  - [ ] Dashboard

- [ ] **Phase 5 — Quality and Production Readiness**
  - [ ] Automated testing
  - [ ] API documentation
  - [ ] Security review
  - [ ] Performance optimization
  - [ ] Docker deployment
  - [ ] Production deployment

---

## Contributing

Contributions, suggestions, and feedback are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Write or update relevant tests.
5. Submit a pull request.

Please keep changes consistent with the project's architecture and development guidelines.

---

## License

The project's license has not yet been established.

---

## Project Status

**CompanyOS is currently under active development.**

The initial focus is on establishing a scalable foundation, implementing secure multi-tenancy, and building the core organizational management capabilities.

---

**CompanyOS — One platform. Every business operation. Connected.**
