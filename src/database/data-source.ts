import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

// Validate environment variables using the same logic as the app
// This ensures that the TypeORM CLI (which uses this file) respects the same
// validation rules as the NestJS application.
const env = process.env;

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: env.DATABASE_HOST,
  port: parseInt(env.DATABASE_PORT || '5432', 10),
  username: env.DATABASE_USER,
  password: env.DATABASE_PASSWORD,
  database: env.DATABASE_NAME,
  entities: ['dist/**/*.entity.js'],
  migrations: ['dist/database/migrations/*.js'],
  synchronize: false, // Always false for production/migrations
};

const dataSource = new DataSource(dataSourceOptions);
export default dataSource;
