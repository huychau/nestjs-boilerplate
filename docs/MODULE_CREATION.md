# Module Creation Guide

This guide outlines the standard process for creating a new feature module and implementing APIs in the NestJS project.

## Prerequisites

Ensure you have the NestJS CLI installed:

```bash
npm i -g @nestjs/cli
```

## Step 1: Generate Resource

Use the NestJS CLI to generate the module, controller, and service structure. We place all feature modules in `src/modules`.

```bash
# Syntax: nest g resource modules/<module-name>
nest g resource modules/post
```

Select **REST API** when prompted.
Select **Yes** for CRUD entry points (optional, but helpful for boilerplate).

## Step 2: Define Entity

Create your entity in `src/modules/<name>/entities/<name>.entity.ts`.
Always extend `BaseEntity` to inherit `id`, `createdAt`, and `updatedAt`.

```typescript
import { Entity, Column } from 'typeorm';
import { BaseEntity } from '@/common/entities/base.entity';

@Entity('posts')
export class Post extends BaseEntity {
  @Column()
  title: string;

  @Column('text')
  content: string;

  @Column({ default: false })
  isPublished: boolean;
}
```

## Step 3: Create DTOs

Define Data Transfer Objects for requests and responses.

### Request DTOs (`dto/create-post.dto.ts`)

Use `class-validator` for input validation.

```typescript
import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty({ example: 'My First Post' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Content goes here...' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}
```

### Response DTOs (`dto/post-response.dto.ts`)

Use `class-transformer` to control what data is sent back. **Always use `@Exclude()` class-level decorator.**

```typescript
import { Exclude, Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

@Exclude()
export class PostResponseDto {
  @Expose()
  @ApiProperty()
  id: string;

  @Expose()
  @ApiProperty()
  title: string;

  @Expose()
  @ApiProperty()
  content: string;

  @Expose()
  @ApiProperty()
  createdAt: Date;
}
```

## Step 4: Implement Service

Inject the repository and implement business logic.

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';
import { CreatePostDto } from './dto/create-post.dto';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
  ) {}

  create(createPostDto: CreatePostDto) {
    const post = this.postsRepository.create(createPostDto);
    return this.postsRepository.save(post);
  }

  findAll() {
    return this.postsRepository.find();
  }

  async findOne(id: string) {
    const post = await this.postsRepository.findOneBy({ id });
    if (!post) throw new NotFoundException(`Post #${id} not found`);
    return post;
  }
}
```

## Step 5: Implement Controller

Use the **Composite API Decorators** (see [API_DECORATORS.md](./API_DECORATORS.md)) to define endpoints.

```typescript
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiCreate, ApiGetAll, ApiGetOne } from '@/common/decorators';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { PostResponseDto } from './dto/post-response.dto';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @ApiCreate(PostResponseDto, 'Create a new post')
  create(@Body() createPostDto: CreatePostDto) {
    return this.postsService.create(createPostDto);
  }

  @Get()
  @ApiGetAll(PostResponseDto, 'Get all posts')
  findAll() {
    return this.postsService.findAll();
  }

  @Get(':id')
  @ApiGetOne(PostResponseDto, 'Get post by ID')
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }
}
```

## Step 6: Register Module

Ensure the module is imported in `app.module.ts`. The CLI usually handles this, but if you created files manually, add it:

```typescript
@Module({
  imports: [
    // ... other modules
    PostsModule,
  ],
})
export class AppModule {}
```

## Checklist

- [ ] Entity extends `BaseEntity`
- [ ] DTOs use `class-validator`
- [ ] Response DTOs use `@Exclude()` and `@Expose()`
- [ ] Controller uses Composite Decorators (`@ApiGetAll`, etc.)
- [ ] Swagger tags added (`@ApiTags`)
- [ ] Module registered in `AppModule`
