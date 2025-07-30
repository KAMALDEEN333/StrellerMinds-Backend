import { Injectable } from '@nestjs/common';
import * as winston from 'winston';
import { ElasticsearchTransport } from 'winston-elasticsearch';

export interface LogData {
  level: string;
  message: string;
  timestamp?: string;
  correlationId?: string;
  traceId?: string;
  userId?: string;
  service?: string;
  environment?: string;
  error?: {
    name: string;
    message: string;
    stack?: string;
    statusCode?: number;
    errorCode?: string;
    traceId?: string;
  };
  request?: {
    method: string;
    url: string;
    userAgent?: string;
    ip?: string;
    body?: any;
    query?: any;
    params?: any;
    headers?: any;
  };
  response?: {
    statusCode: number;
    duration?: number;
    size?: number;
  };
  performance?: {
    duration: number;
    memoryUsage?: any;
    cpuUsage?: any;
  };
  business?: {
    operation: string;
    entityType?: string;
    entityId?: string;
    success: boolean;
    metadata?: any;
  };
  [key: string]: any;
}

@Injectable()
export class LoggingService {
  private logger: winston.Logger;

  constructor() {
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json(),
        winston.format.printf(({ timestamp, level, message, ...meta }) => {
          return JSON.stringify({
            timestamp,
            level,
            message,
            service: process.env.SERVICE_NAME || 'nestjs-app',
            environment: process.env.NODE_ENV || 'development',
            ...meta,
          });
        }),
      ),
      defaultMeta: {
        service: process.env.SERVICE_NAME || 'nestjs-app',
        environment: process.env.NODE_ENV || 'development',
      },
      transports: this.createTransports(),
    });
  }

  async log(data: LogData): Promise<void> {
    const logEntry = {
      ...data,
      timestamp: data.timestamp || new Date().toISOString(),
    };

    this.logger.log(data.level, data.message, logEntry);
  }

  async info(message: string, meta?: any): Promise<void> {
    await this.log({ level: 'info', message, ...meta });
  }

  async warn(message: string, meta?: any): Promise<void> {
    await this.log({ level: 'warn', message, ...meta });
  }

  async error(message: string, error?: Error, meta?: any): Promise<void> {
    const errorData: LogData = {
      level: 'error',
      message,
      ...meta,
    };

    if (error) {
      errorData.error = {
        name: error.constructor.name,
        message: error.message,
        stack: error.stack,
      };
    }

    await this.log(errorData);
  }

  async debug(message: string, meta?: any): Promise<void> {
    await this.log({ level: 'debug', message, ...meta });
  }

  async logRequest(request: any, response: any, duration: number): Promise<void> {
    await this.log({
      level: 'info',
      message: 'HTTP Request',
      request: {
        method: request.method,
        url: request.url,
        userAgent: request.get('User-Agent'),
        ip: request.ip,
        correlationId: request.headers['x-correlation-id'],
      },
      response: {
        statusCode: response.statusCode,
        duration,
      },
    });
  }

  async logBusinessOperation(operation: string, success: boolean, metadata?: any): Promise<void> {
    await this.log({
      level: success ? 'info' : 'warn',
      message: 'Business Operation',
      business: {
        operation,
        success,
        metadata,
      },
    });
  }

  async logPerformance(operation: string, duration: number, metadata?: any): Promise<void> {
    await this.log({
      level: duration > 5000 ? 'warn' : 'info',
      message: 'Performance Metric',
      performance: {
        duration,
        operation,
        ...metadata,
      },
    });
  }

  private createTransports(): winston.transport[] {
    const transports: winston.transport[] = [];

    // Console transport for development
    if (process.env.NODE_ENV === 'development') {
      transports.push(
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple(),
          ),
        }),
      );
    }

    // File transports for production
    if (process.env.NODE_ENV === 'production') {
      transports.push(
        new winston.transports.File({
          filename: 'logs/error.log',
          level: 'error',
          maxsize: 5242880, // 5MB
          maxFiles: 5,
        }),
        new winston.transports.File({
          filename: 'logs/combined.log',
          maxsize: 5242880, // 5MB
          maxFiles: 5,
        }),
      );
    }

    // Elasticsearch transport if configured
    if (process.env.ELASTICSEARCH_URL) {
      transports.push(
        new ElasticsearchTransport({
          level: 'info',
          clientOpts: {
            node: process.env.ELASTICSEARCH_URL,
            auth: process.env.ELASTICSEARCH_AUTH ? {
              username: process.env.ELASTICSEARCH_USERNAME,
              password: process.env.ELASTICSEARCH_PASSWORD,
            } : undefined,
          },
          index: `${process.env.SERVICE_NAME || 'nestjs-app'}-logs`,
        }),
      );
    }

    return transports;
  }
}