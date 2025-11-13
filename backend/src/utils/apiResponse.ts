/**
 * Standardized API response utility
 * Provides consistent response format across the application
 */
export class ApiResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data?: any;

  constructor(statusCode: number, message: string, data: any = null) {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    if (data !== null && data !== undefined) {
      this.data = data;
    }
  }

  static success(message: string, data: any = null): ApiResponse {
    return new ApiResponse(200, message, data);
  }

  static created(message: string, data: any = null): ApiResponse {
    return new ApiResponse(201, message, data);
  }

  static badRequest(message: string, data: any = null): ApiResponse {
    return new ApiResponse(400, message, data);
  }

  static unauthorized(message: string, data: any = null): ApiResponse {
    return new ApiResponse(401, message, data);
  }

  static notFound(message: string, data: any = null): ApiResponse {
    return new ApiResponse(404, message, data);
  }

  static serverError(message: string, data: any = null): ApiResponse {
    return new ApiResponse(500, message, data);
  }
}

