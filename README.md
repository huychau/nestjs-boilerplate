# NestJS Boilerplate

A robust and scalable RESTful API built with [NestJS](https://nestjs.com/), designed for applications. This project implements best practices, modular architecture, and comprehensive documentation.

## 🚀 Features

- **Modular Architecture**: Organized structure with clear separation of concerns (Modules, Common, Shared).
- **User Management**: Complete CRUD operations for user management.
- **Database Integration**: PostgreSQL integration using [TypeORM](https://typeorm.io/).
- **API Documentation**: Auto-generated Swagger/OpenAPI documentation.
- **Standardized Responses**: Consistent API response structure and error handling.
- **Pagination**: Reusable pagination DTOs and utilities.
- **Validation**: Global validation pipes using `class-validator`.
- **Docker Support**: Docker Compose configuration for database setup.
- **Code Quality**: ESLint and Prettier configuration for consistent code style.

## 🛠️ Tech Stack

- **Framework**: [NestJS](https://nestjs.com/) (Node.js)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **ORM**: [TypeORM](https://typeorm.io/)
- **Package Manager**: [pnpm](https://pnpm.io/)
- **Documentation**: [Swagger UI](https://swagger.io/)
- **Containerization**: [Docker](https://www.docker.com/)

## 📂 Project Structure

The project follows a structured organization to ensure scalability and maintainability.

```
src/
├── common/               # Shared resources (DTOs, decorators, filters, etc.)
│   ├── decorators/       # Custom decorators
│   ├── dto/              # Common DTOs
│   ├── entities/         # Base entities
│   ├── filters/          # Exception filters
│   ├── interceptors/     # Global interceptors
│   ├── interfaces/       # TypeScript interfaces
│   └── utils/            # Utility functions
├── config/               # Configuration files
├── constants/            # Application-wide constants
├── database/             # Database configuration and migrations
├── modules/              # Feature modules (e.g., UserModule, AuthModule)
├── shared/               # Shared modules and services (e.g., AuthService)
└── main.ts               # Application entry point
```

For a detailed explanation of the project structure, please refer to [docs/STRUCTURE.md](docs/STRUCTURE.md).

## ⚡ Getting Started

### Prerequisites

- Node.js (v18 or later)
- pnpm
- Docker & Docker Compose

### Installation

1.  **Clone the repository**

    ```bash
    git clone <repository-url>
    cd nestjs-boilerplate
    ```

2.  **Install dependencies**

    ```bash
    pnpm install
    ```

3.  **Environment Configuration**

    Copy the example environment file and configure your variables:

    ```bash
    cp .env.example .env
    ```

    Update `.env` with your database credentials.

### Database Setup

Start the PostgreSQL database using Docker Compose:

```bash
docker-compose up -d
```

### Running the Application

```bash
# development
pnpm run start

# watch mode
pnpm run start:dev

# production mode
pnpm run start:prod
```

The API will be available at `http://localhost:4000/api/v1`.

## 📚 API Documentation

Once the application is running, you can access the Swagger documentation at:

```
http://localhost:4000/api/docs
```

## 🧪 Testing

```bash
# unit tests
pnpm run test

# e2e tests
pnpm run test:e2e

# test coverage
pnpm run test:cov
```

## 🤝 Contributing

1.  Fork the repository
2.  Create your feature branch (`git checkout -b feature/amazing-feature`)
3.  Commit your changes (`git commit -m 'Add some amazing feature'`)
4.  Push to the branch (`git push origin feature/amazing-feature`)
5.  Open a Pull Request

## 📄 License

This project is [UNLICENSED](LICENSE).
