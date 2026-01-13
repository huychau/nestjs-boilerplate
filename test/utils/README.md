# E2E Test Utilities

This directory contains reusable utilities for end-to-end (E2E) testing in the NestJS application.

## Files

### `e2e-test.helper.ts`

Provides standardized utilities for setting up and tearing down E2E tests.

## Usage

### Basic Setup

```typescript
import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  createE2ETestApp,
  cleanupE2ETestApp,
  cleanupTestData,
} from './utils/e2e-test.helper';
import { YourModule } from '../src/modules/your-module/your.module';
import { YourEntity } from '../src/modules/your-module/entities/your.entity';

describe('Your API (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    ({ app, dataSource } = await createE2ETestApp({
      modules: [YourModule],
      entities: [YourEntity],
    }));
  });

  afterAll(async () => {
    await cleanupTestData(dataSource, 'your_table', 'email LIKE $1', [
      '%@test-e2e.com',
    ]);
    await cleanupE2ETestApp(app, dataSource);
  });

  // Your tests here...
});
```

### Multiple Modules

```typescript
beforeAll(async () => {
  ({ app, dataSource } = await createE2ETestApp({
    modules: [UserModule, PostModule, CommentModule],
    entities: [User, Post, Comment],
  }));
});
```

### Custom Configuration

```typescript
beforeAll(async () => {
  ({ app, dataSource } = await createE2ETestApp({
    modules: [YourModule],
    entities: [YourEntity],
    synchronize: true, // Auto-sync schema (default: true)
    dropSchema: false, // Drop schema before tests (default: false)
  }));
});
```

## API Reference

### `createE2ETestApp(config: E2ETestConfig)`

Creates and initializes a NestJS application for E2E testing.

**Parameters:**

- `config.modules`: Array of NestJS modules to import
- `config.entities`: Array of TypeORM entities to register
- `config.synchronize`: Whether to auto-sync schema (default: `true`)
- `config.dropSchema`: Whether to drop schema before tests (default: `false`)

**Returns:**

- `{ app: INestApplication, dataSource: DataSource }`

**Features:**

- Configures TypeORM with test database
- Applies global validation pipes
- Loads environment configuration
- Auto-creates database schema

### `cleanupE2ETestApp(app, dataSource?)`

Cleans up and closes the E2E test application.

**Parameters:**

- `app`: The NestJS application instance
- `dataSource`: Optional TypeORM DataSource instance

**Usage:**

```typescript
afterAll(async () => {
  await cleanupE2ETestApp(app, dataSource);
});
```

### `cleanupTestData(dataSource, tableName, whereClause?, params?)`

Removes test data from specific database tables.

**Parameters:**

- `dataSource`: TypeORM DataSource instance
- `tableName`: Name of the table to clean
- `whereClause`: Optional SQL WHERE clause
- `params`: Optional parameters for the WHERE clause

**Examples:**

```typescript
// Clean all test users
await cleanupTestData(dataSource, 'users', 'email LIKE $1', ['%@test-e2e.com']);

// Clean all data from a table
await cleanupTestData(dataSource, 'posts');

// Clean with multiple conditions
await cleanupTestData(
  dataSource,
  'comments',
  'created_at < $1 AND is_test = $2',
  [new Date(), true],
);
```

## Environment Variables

The test utilities use the following environment variables with fallback defaults:

- `DATABASE_HOST` (default: `localhost`)
- `DATABASE_PORT` (default: `5432`)
- `DATABASE_USER` (default: `postgres`)
- `DATABASE_PASSWORD` (default: `postgres`)
- `DATABASE_NAME` (default: `nestjs`)

## Best Practices

1. **Always clean up test data** in `afterAll` to avoid polluting the database
2. **Use unique identifiers** for test data (e.g., `@test-e2e.com` email suffix)
3. **Keep tests isolated** - don't rely on data from other tests
4. **Use transactions** for tests that modify data if possible
5. **Document test data patterns** in your test files

## Example: Complete E2E Test

```typescript
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import {
  createE2ETestApp,
  cleanupE2ETestApp,
  cleanupTestData,
} from './utils/e2e-test.helper';
import { UserModule } from '../src/modules/user/user.module';
import { User } from '../src/modules/user/entities/user.entity';

describe('User API (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    ({ app, dataSource } = await createE2ETestApp({
      modules: [UserModule],
      entities: [User],
    }));
  });

  afterAll(async () => {
    await cleanupTestData(dataSource, 'users', 'email LIKE $1', [
      '%@test-e2e.com',
    ]);
    await cleanupE2ETestApp(app, dataSource);
  });

  it('should create a user', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .send({
        email: 'test@test-e2e.com',
        firstName: 'Test',
        lastName: 'User',
      })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.email).toBe('test@test-e2e.com');
  });
});
```

## Troubleshooting

### Database Connection Issues

If tests fail with database connection errors:

1. Ensure Docker is running: `docker-compose up db`
2. Check environment variables in `.env`
3. Verify database is accessible: `psql -h localhost -U postgres -d nestjs`

### Schema Synchronization Issues

If entity changes aren't reflected:

1. Set `dropSchema: true` temporarily to recreate schema
2. Run migrations before tests
3. Check entity imports are correct

### Test Data Cleanup

If tests leave behind data:

1. Verify `afterAll` cleanup is called
2. Check WHERE clause matches test data pattern
3. Use unique identifiers for all test data
