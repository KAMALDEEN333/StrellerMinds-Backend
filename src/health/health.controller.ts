import { Controller, Get } from "@nestjs/common"
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger"
import { HealthService } from "./health.service"

@ApiTags("Health")
@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: "Health check endpoint" })
  @ApiResponse({ status: 200, description: "Service is healthy" })
  @ApiResponse({ status: 503, description: "Service is unhealthy" })
  async check() {
    return this.healthService.check()
  }

  @Get("ready")
  @ApiOperation({ summary: "Readiness check endpoint" })
  @ApiResponse({ status: 200, description: "Service is ready" })
  @ApiResponse({ status: 503, description: "Service is not ready" })
  async ready() {
    return this.healthService.readiness()
  }

  @Get("live")
  @ApiOperation({ summary: "Liveness check endpoint" })
  @ApiResponse({ status: 200, description: "Service is alive" })
  @ApiResponse({ status: 503, description: "Service is not alive" })
  async live() {
    return this.healthService.liveness()
  }

  @Get("database")
  @ApiOperation({ summary: "Database health check" })
  @ApiResponse({ status: 200, description: "Database is healthy" })
  @ApiResponse({ status: 503, description: "Database is unhealthy" })
  async database() {
    try {
      const result = await this.healthService.checkDatabase()
      return {
        status: "ok",
        check: "database",
        result
      }
    } catch (error: any) {
      return {
        status: "error",
        check: "database",
        error: error.message
      }
    }
  }

  @Get("redis")
  @ApiOperation({ summary: "Redis health check" })
  @ApiResponse({ status: 200, description: "Redis is healthy" })
  @ApiResponse({ status: 503, description: "Redis is unhealthy" })
  async redis() {
    try {
      const result = await this.healthService.checkRedis()
      return {
        status: "ok",
        check: "redis",
        result
      }
    } catch (error: any) {
      return {
        status: "error",
        check: "redis",
        error: error.message
      }
    }
  }

  @Get("email")
  @ApiOperation({ summary: "Email service health check" })
  @ApiResponse({ status: 200, description: "Email service is healthy" })
  @ApiResponse({ status: 503, description: "Email service is unhealthy" })
  async email() {
    try {
      const result = await this.healthService.checkEmailService()
      return {
        status: "ok",
        check: "email",
        result
      }
    } catch (error: any) {
      return {
        status: "error",
        check: "email",
        error: error.message
      }
    }
  }

  @Get("payment")
  @ApiOperation({ summary: "Payment service health check" })
  @ApiResponse({ status: 200, description: "Payment service is healthy" })
  @ApiResponse({ status: 503, description: "Payment service is unhealthy" })
  async payment() {
    try {
      const result = await this.healthService.checkPaymentService()
      return {
        status: "ok",
        check: "payment",
        result
      }
    } catch (error: any) {
      return {
        status: "error",
        check: "payment",
        error: error.message
      }
    }
  }

  @Get("cache")
  @ApiOperation({ summary: "Cache service health check" })
  @ApiResponse({ status: 200, description: "Cache service is healthy" })
  @ApiResponse({ status: 503, description: "Cache service is unhealthy" })
  async cache() {
    try {
      const result = await this.healthService.checkCacheService()
      return {
        status: "ok",
        check: "cache",
        result
      }
    } catch (error: any) {
      return {
        status: "error",
        check: "cache",
        error: error.message
      }
    }
  }
}