import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { UserModule } from '../src/modules/user/user.module';
import { User } from '../src/modules/user/entities/user.entity';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard';
import { createE2ETestApp, cleanupE2ETestApp, cleanupTestData } from './utils/e2e-test.helper';

describe('User API (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let createdUserId: string;

  beforeAll(async () => {
    ({ app, dataSource } = await createE2ETestApp({
      modules: [UserModule],
      entities: [User],
      overrides: (builder) => {
        builder.overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true });
      },
    }));

    // Seed a test user directly in the database
    const userRepository = dataSource.getRepository(User);
    const user = userRepository.create({
      email: 'john.doe@test-e2e.com',
      firstName: 'John',
      lastName: 'Doe',
      isActive: true,
    });
    const savedUser = await userRepository.save(user);
    createdUserId = savedUser.id;
  });

  afterAll(async () => {
    // Clean up test data
    await cleanupTestData(dataSource, 'users', 'email LIKE $1', ['%@test-e2e.com']);
    await cleanupE2ETestApp(app, dataSource);
  });

  describe('GET /users', () => {
    it('should return an array of users', async () => {
      const response = await request(app.getHttpServer()).get('/users').expect(200);

      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);

      // Verify structure of returned users
      const user = response.body.data[0];
      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('email');
      expect(user).toHaveProperty('isActive');
      expect(user).toHaveProperty('createdAt');
      expect(user).toHaveProperty('updatedAt');
    });
  });

  describe('GET /users/:id', () => {
    it('should return a user by id', async () => {
      const response = await request(app.getHttpServer()).get(`/users/${createdUserId}`).expect(200);

      expect(response.body.data.id).toBe(createdUserId);
      expect(response.body.data.email).toBe('john.doe@test-e2e.com');
      expect(response.body.data.firstName).toBe('John');
      expect(response.body.data.lastName).toBe('Doe');
    });

    it('should return 404 when user not found', async () => {
      const nonExistentId = '123e4567-e89b-12d3-a456-426614174999';

      const response = await request(app.getHttpServer()).get(`/users/${nonExistentId}`).expect(404);

      expect(response.body.message).toContain('not found');
    });
  });

  describe('PATCH /users/:id', () => {
    it('should update a user', async () => {
      const updateUserDto = {
        firstName: 'Jane',
        lastName: 'Smith',
      };

      const response = await request(app.getHttpServer())
        .patch(`/users/${createdUserId}`)
        .send(updateUserDto)
        .expect(200);

      expect(response.body.data.id).toBe(createdUserId);
      expect(response.body.data.firstName).toBe(updateUserDto.firstName);
      expect(response.body.data.lastName).toBe(updateUserDto.lastName);
      expect(response.body.data.email).toBe('john.doe@test-e2e.com'); // Email unchanged
    });

    it('should update user email', async () => {
      const updateUserDto = {
        email: 'jane.smith@test-e2e.com',
      };

      const response = await request(app.getHttpServer())
        .patch(`/users/${createdUserId}`)
        .send(updateUserDto)
        .expect(200);

      expect(response.body.data.email).toBe(updateUserDto.email);
    });

    it('should return 404 when updating non-existent user', async () => {
      const nonExistentId = '123e4567-e89b-12d3-a456-426614174999';
      const updateUserDto = {
        firstName: 'Test',
      };

      const response = await request(app.getHttpServer())
        .patch(`/users/${nonExistentId}`)
        .send(updateUserDto)
        .expect(404);

      expect(response.body.message).toContain('not found');
    });
  });

  describe('DELETE /users/:id', () => {
    it('should return 404 when deleting non-existent user', async () => {
      const nonExistentId = '123e4567-e89b-12d3-a456-426614174999';

      const response = await request(app.getHttpServer()).delete(`/users/${nonExistentId}`).expect(404);

      expect(response.body.message).toContain('not found');
    });

    it('should delete a user', async () => {
      await request(app.getHttpServer()).delete(`/users/${createdUserId}`).expect(204);

      // Verify user is deleted
      await request(app.getHttpServer()).get(`/users/${createdUserId}`).expect(404);
    });
  });

  describe('Full CRUD Flow', () => {
    it('should complete a full user lifecycle (excluding create)', async () => {
      // Seed a new user for this flow
      const userRepository = dataSource.getRepository(User);
      const user = userRepository.create({
        email: 'lifecycle@test-e2e.com',
        firstName: 'Test',
        lastName: 'User',
        isActive: true,
      });
      const savedUser = await userRepository.save(user);
      const userId = savedUser.id;

      // 1. Read
      const getResponse = await request(app.getHttpServer()).get(`/users/${userId}`).expect(200);

      expect(getResponse.body.data.email).toBe('lifecycle@test-e2e.com');

      // 2. Update
      const updateResponse = await request(app.getHttpServer())
        .patch(`/users/${userId}`)
        .send({ firstName: 'Updated' })
        .expect(200);

      expect(updateResponse.body.data.firstName).toBe('Updated');

      // 3. Delete
      await request(app.getHttpServer()).delete(`/users/${userId}`).expect(204);

      // 4. Verify deletion
      await request(app.getHttpServer()).get(`/users/${userId}`).expect(404);
    });
  });
});
