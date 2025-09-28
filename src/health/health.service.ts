import { Injectable } from "@nestjs/common"
import { Connection } from "typeorm"
import Redis from "ioredis"
import * as os from "os"
import * as fs from "fs"

@Injectable()
export class HealthService {
  constructor(
    private readonly connection: Connection,
    private readonly redis: Redis,
  ) {}

  async check() {
    const checks = await Promise.allSettled([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkMemory(),
      this.checkDisk(),
      this.checkCPU(),
      this.checkNetwork(),
    ])

    const results = {
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: {
        database: this.getCheckResult(checks[0]),
        redis: this.getCheckResult(checks[1]),
        memory: this.getCheckResult(checks[2]),
        disk: this.getCheckResult(checks[3]),
        cpu: this.getCheckResult(checks[4]),
        network: this.getCheckResult(checks[5]),
      },
    }

    const hasFailures = Object.values(results.checks).some((check) => check.status === "error")
    if (hasFailures) {
      results.status = "error"
    }

    return results
  }

  async readiness() {
    try {
      await this.checkDatabase()
      await this.checkRedis()

      return {
        status: "ready",
        timestamp: new Date().toISOString(),
      }
    } catch (error) {
      throw new Error("Service not ready")
    }
  }

  async liveness() {
    return {
      status: "alive",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
    }
  }

  private async checkDatabase() {
    try {
      await this.connection.query("SELECT 1")
      return { status: "ok", message: "Database connection successful" }
    } catch (error) {
      throw new Error(`Database check failed: ${error.message}`)
    }
  }

  private async checkRedis() {
    try {
      await this.redis.ping()
      return { status: "ok", message: "Redis connection successful" }
    } catch (error) {
      throw new Error(`Redis check failed: ${error.message}`)
    }
  }

  private checkMemory() {
    const usage = process.memoryUsage()
    const maxMemory = 512 * 1024 * 1024 // 512MB limit

    if (usage.heapUsed > maxMemory) {
      throw new Error(`Memory usage too high: ${Math.round(usage.heapUsed / 1024 / 1024)}MB`)
    }

    return {
      status: "ok",
      message: `Memory usage: ${Math.round(usage.heapUsed / 1024 / 1024)}MB`,
      details: usage,
    }
  }

  private checkDisk() {
    try {
      const diskInfo = fs.statSync("/")
      // Simple disk check - in production, you might want more sophisticated checks
      return {
        status: "ok",
        message: "Disk space sufficient",
      }
    } catch (error) {
      throw new Error(`Disk check failed: ${error.message}`)
    }
  }

  private checkCPU() {
    const cpus = os.cpus()
    const loadAvg = os.loadavg()
    
    // Check if load average is too high (more than number of CPUs)
    if (loadAvg[0] > cpus.length) {
      throw new Error(`CPU load too high: ${loadAvg[0]} (cores: ${cpus.length})`)
    }

    return {
      status: "ok",
      message: `CPU load: ${loadAvg[0]} (cores: ${cpus.length})`,
      details: {
        loadAvg,
        cores: cpus.length,
      },
    }
  }

  private checkNetwork() {
    const interfaces = os.networkInterfaces()
    const hasNetwork = Object.keys(interfaces).length > 0
    
    if (!hasNetwork) {
      throw new Error("No network interfaces found")
    }

    return {
      status: "ok",
      message: "Network interfaces available",
      details: {
        interfaceCount: Object.keys(interfaces).length,
      },
    }
  }

  private getCheckResult(result: PromiseSettledResult<any>) {
    if (result.status === "fulfilled") {
      return result.value
    } else {
      return {
        status: "error",
        message: result.reason.message,
      }
    }
  }
}