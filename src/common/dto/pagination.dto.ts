import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min, Max, IsIn } from 'class-validator';
import { DATABASE_CONFIG } from '@/constants';

/**
 * Pagination query DTO
 */
export class PaginationDto {
  @ApiPropertyOptional({
    description: 'Number of items to skip',
    minimum: 0,
    default: 0,
    example: 0,
  })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  offset: number = 0;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    minimum: DATABASE_CONFIG.MIN_PAGE_SIZE,
    maximum: DATABASE_CONFIG.MAX_PAGE_SIZE,
    default: DATABASE_CONFIG.DEFAULT_PAGE_SIZE,
    example: 10,
  })
  @Type(() => Number)
  @IsInt()
  @Min(DATABASE_CONFIG.MIN_PAGE_SIZE)
  @Max(DATABASE_CONFIG.MAX_PAGE_SIZE)
  @IsOptional()
  limit: number = DATABASE_CONFIG.DEFAULT_PAGE_SIZE;

  @ApiPropertyOptional({
    description: 'Field to sort by',
    example: 'createdAt',
  })
  @IsString()
  @IsOptional()
  sortBy?: string;

  @ApiPropertyOptional({
    description: 'Sort order',
    enum: ['ASC', 'DESC'],
    default: 'DESC',
    example: 'DESC',
  })
  @IsIn(['ASC', 'DESC'])
  @IsOptional()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
