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
    return this.healthService.checkDatabase()
  }

  @Get("redis")
  @ApiOperation({ summary: "Redis health check" })
  @ApiResponse({ status: 200, description: "Redis is healthy" })
  @ApiResponse({ status: 503, description: "Redis is unhealthy" })
  async redis() {
    return this.healthService.checkRedis()
  }

  @Get("email")
  @ApiOperation({ summary: "Email service health check" })
  @ApiResponse({ status: 200, description: "Email service is healthy" })
  @ApiResponse({ status: 503, description: "Email service is unhealthy" })
  async email() {
    return this.healthService.checkEmailService()
  }

  @Get("payment")
  @ApiOperation({ summary: "Payment service health check" })
  @ApiResponse({ status: 200, description: "Payment service is healthy" })
  @ApiResponse({ status: 503, description: "Payment service is unhealthy" })
  async payment() {
    return this.healthService.checkPaymentService()
  }

  @Get("cache")
  @ApiOperation({ summary: "Cache service health check" })
  @ApiResponse({ status: 200, description: "Cache service is healthy" })
  @ApiResponse({ status: 503, description: "Cache service is unhealthy" })
  async cache() {
    return this.healthService.checkCacheService()
  }
}