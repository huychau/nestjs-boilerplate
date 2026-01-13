# Project Structure Documentation

This document describes the organized structure of the NestJS project.

## Directory Structure

```
src/
├── common/               # Shared resources
│   ├── decorators/       # Custom decorators
│   ├── dto/              # Common DTOs
│   ├── entities/         # Abstract base entities
│   ├── filters/          # Exception filters
│   ├── interceptors/     # Global interceptors
│   ├── interfaces/       # TypeScript interfaces
│   ├── utils/            # Common utilities
│   └── index.ts
├── config/               # Configuration files
├── constants/            # Application constants
├── database/             # Database configuration
├── modules/              # Feature modules
│   ├── auth/            # Authentication module
│   └── user/            # User module
├── shared/               # Shared services
│   └── services/
│       └── auth/        # Auth service (Cognito)
└── main.ts               # Application entry point
```

## Folder Descriptions

### `common/`

Contains reusable code shared across the application:

- **decorators/**: Custom decorators (e.g., `@CurrentUser`, `@ApiStandardResponse`)
- **dto/**: Common Data Transfer Objects (pagination, API responses)
- **entities/**: Abstract base entity with common fields
- **filters/**: Global exception filters
- **interceptors/**: Global interceptors (Transform, Logging)
- **interfaces/**: TypeScript interfaces (Pagination, API Response)
- **utils/**: Utility functions (string, date, pagination)

### `constants/`

Application-wide constants:

- **database.constants.ts**: Database pagination limits, table names
- **api.constants.ts**: API messages, HTTP status codes

### `shared/`

External service integrations and shared modules:

- **services/auth/**: Authentication service (AWS Cognito)

## Usage Examples

### Using Pagination DTO

```typescript
import { PaginationDto } from '@/common/dto';

@Get()
async findAll(@Query() paginationDto: PaginationDto) {
  return this.service.findAll(paginationDto);
}
```

### Using Base Entity

```typescript
import { BaseEntity } from '@/common/entities';

@Entity('posts')
export class Post extends BaseEntity {
  @Column()
  title: string;

  // id, createdAt, updatedAt inherited from BaseEntity
}
```

### Using API Response Decorator

````typescript
```typescript
import { ApiStandardResponse } from '@/common/decorators';

@Get(':id')
@ApiStandardResponse(200, 'User retrieved successfully', UserResponseDto)
async findOne(@Param('id') id: string) {
  return this.service.findOne(id);
}
````

### Using Utilities

```typescript
import { StringUtil, DateUtil, PaginationUtil } from '@/common/utils';

// String utilities
const slug = StringUtil.slugify('Hello World'); // 'hello-world'

// Date utilities
const tomorrow = DateUtil.addDays(new Date(), 1);

// Pagination utilities
const meta = PaginationUtil.calculateMeta(100, 1, 10);
```

### Using Constants

```typescript
import { DATABASE_CONFIG, API_MESSAGES } from '@/constants';

const limit = DATABASE_CONFIG.DEFAULT_PAGE_SIZE; // 10
const message = API_MESSAGES.SUCCESS.CREATED; // 'Resource created successfully'
```

## Best Practices

1. **Use barrel exports**: Import from index files for cleaner imports

   ```typescript
   import { PaginationDto, ApiResponseDto } from '@/common/dto';
   ```

2. **Extend base entity**: All entities should extend `BaseEntity`

   ```typescript
   export class User extends BaseEntity {}
   ```

3. **Use decorators**: Leverage custom decorators for consistent API documentation

4. **Centralize constants**: Add new constants to appropriate files in `constants/`

5. **Add utilities**: Place reusable functions in `common/utils/`

6. **External services**: Add new external services to `shared/services/`

## Adding New Components

### Adding a New Utility

1. Create file in `src/common/utils/your-util.util.ts`
2. Export from `src/common/utils/index.ts`
3. Use with `import { YourUtil } from '@/common/utils'`

### Adding a New Decorator

1. Create file in `src/common/decorators/your-decorator.decorator.ts`
2. Export from `src/common/decorators/index.ts`
3. Use with `import { YourDecorator } from '@/common/decorators'`

### Adding a New External Service

1. Create folder `src/shared/services/your-service/`
2. Add service, module, and interfaces
3. Export from `src/shared/index.ts`

## Path Aliases

The project uses TypeScript path aliases for clean imports:

- `@/` → `src/`
- `@/common` → `src/common`
- `@/constants` → `src/constants`
- `@/modules` → `src/modules`
- `@/shared` → `src/shared`

Configured in `tsconfig.json`:

```json
{
  "paths": {
    "@/*": ["src/*"]
  }
}
```
