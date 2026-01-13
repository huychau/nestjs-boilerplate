import { Test, TestingModule, TestingModuleBuilder } from '@nestjs/testing';
import { INestApplication, Type, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { TransformInterceptor } from '../../src/common/interceptors/transform.interceptor';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter';

/**
 * Configuration options for creating E2E test application
 */
export interface E2ETestConfig {
  /**
   * Modules to import (e.g., UserModule, PostModule)
   */
  modules: Type<any>[];

  /**
   * TypeORM entities to register
   */
  entities: Type<any>[];

  /**
   * Whether to drop schema before tests (default: false)
   */
  dropSchema?: boolean;

  /**
   * Whether to synchronize schema (default: true for tests)
   */
  synchronize?: boolean;

  /**
   * Function to override providers/guards
   */
  overrides?: (builder: TestingModuleBuilder) => void;
}

/**
 * Creates and configures a NestJS application for E2E testing
 *
 * @param config - Configuration for the test application
 * @returns Object containing the initialized app and dataSource
 *
 * @example
 * ```typescript
 * let app: INestApplication;
 * let dataSource: DataSource;
 *
 * beforeAll(async () => {
 *   ({ app, dataSource } = await createE2ETestApp({
 *     modules: [UserModule],
 *     entities: [User],
 *   }));
 * });
 *
 * afterAll(async () => {
 *   await cleanupE2ETestApp(app, dataSource);
 * });
 * ```
 */
export async function createE2ETestApp(
  config: E2ETestConfig,
): Promise<{ app: INestApplication; dataSource: DataSource }> {
  const { modules, entities, dropSchema = false, synchronize = true, overrides } = config;

  const builder = Test.createTestingModule({
    imports: [
      ConfigModule.forRoot({
        isGlobal: true,
      }),
      TypeOrmModule.forRoot({
        type: 'postgres',
        host: process.env.DATABASE_HOST,
        port: parseInt(process.env.DATABASE_PORT || '5432', 10),
        username: process.env.DATABASE_USER,
        password: process.env.DATABASE_PASSWORD,
        database: process.env.DATABASE_NAME,
        entities,
        synchronize,
        dropSchema,
      }),
      ...modules,
    ],
  });

  if (overrides) {
    overrides(builder);
  }

  const moduleFixture: TestingModule = await builder.compile();

  const app = moduleFixture.createNestApplication();

  // Apply the same validation pipe as in main.ts
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Apply global interceptors and filters
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());

  await app.init();

  const dataSource = moduleFixture.get<DataSource>(DataSource);

  return { app, dataSource };
}

/**
 * Cleans up the E2E test application and closes connections
 *
 * @param app - The NestJS application instance
 * @param dataSource - The TypeORM DataSource instance (optional)
 *
 * @example
 * ```typescript
 * afterAll(async () => {
 *   await cleanupE2ETestApp(app, dataSource);
 * });
 * ```
 */
export async function cleanupE2ETestApp(app: INestApplication, dataSource?: DataSource): Promise<void> {
  if (dataSource && dataSource.isInitialized) {
    await dataSource.destroy();
  }
  await app.close();
}

/**
 * Cleans up test data from specific tables
 *
 * @param dataSource - The TypeORM DataSource instance
 * @param tableName - Name of the table to clean
 * @param whereClause - Optional WHERE clause (e.g., "email LIKE '%@test.com'")
 * @param params - Parameters for the WHERE clause
 *
 * @example
 * ```typescript
 * // Clean all test users
 * await cleanupTestData(dataSource, 'users', 'email LIKE $1', ['%@test-e2e.com']);
 *
 * // Clean all data from a table
 * await cleanupTestData(dataSource, 'posts');
 * ```
 */
export async function cleanupTestData(
  dataSource: DataSource,
  tableName: string,
  whereClause?: string,
  params?: any[],
): Promise<void> {
  if (!dataSource || !dataSource.isInitialized) {
    return;
  }

  try {
    if (whereClause && params) {
      await dataSource.query(`DELETE FROM ${tableName} WHERE ${whereClause}`, params);
    } else {
      await dataSource.query(`DELETE FROM ${tableName}`);
    }
  } catch (error) {
    console.warn(`Failed to cleanup test data from ${tableName}:`, error);
  }
}
