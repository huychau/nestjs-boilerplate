import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiResponseDto } from '../dto/api-response.dto';

/**
 * Global HTTP exception filter
 * Catches all HTTP exceptions and formats them consistently
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    // Extract error message
    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse as any).message || exception.message;

    // Log the error
    this.logger.error(`HTTP ${status} Error: ${message}`, exception.stack, `${request.method} ${request.url}`);

    // Create standardized error response
    const errorResponse = ApiResponseDto.error(
      Array.isArray(message) ? message.join(', ') : message,
      exception.name,
      status >= HttpStatus.INTERNAL_SERVER_ERROR ? undefined : (exceptionResponse as any).error,
    );

    response.status(status).json(errorResponse);
  }
}
