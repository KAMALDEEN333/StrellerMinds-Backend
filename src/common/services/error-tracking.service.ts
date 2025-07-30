import { Injectable, Logger } from '@nestjs/common';
import * as Sentry from '@sentry/node';
import { ConfigService } from '@nestjs/config';

export interface ErrorContext {
  tags?: Record<string, string>;
  user?: {
    id: string;
    email?: string;
    username?: string;
  };
  extra?: Record<string, any>;
  level?: Sentry.SeverityLevel;
  fingerprint?: string[];
}

@Injectable()
export class ErrorTrackingService {
  private readonly logger = new Logger(ErrorTrackingService.name);
  private isInitialized = false;

  constructor(private readonly configService: ConfigService) {
    this.initializeSentry();
  }

  private initializeSentry(): void {
    const sentryDsn = this.configService.get<string>('SENTRY_DSN');
    
    if (!sentryDsn) {
      this.logger.warn('Sentry DSN not configured. Error tracking will be limited.');
      return;
    }

    Sentry.init({
      dsn: sentryDsn,
      environment: this.configService.get<string>('NODE_ENV', 'development'),
      release: this.configService.get<string>('APP_VERSION', '1.0.0'),
      tracesSampleRate: this.configService.get<number>('SENTRY_TRACES_SAMPLE_RATE', 0.1),
      integrations: [
        new Sentry.Integrations.Http({ tracing: true }),
        new Sentry.Integrations.Express({ app: undefined }),
      ],
      beforeSend: (event) => {
        // Filter out sensitive data
        if (event.request?.data) {
          event.request.data = this.sanitizeData(event.request.data);
        }
        return event;
      },
    });

    this.isInitialized = true;
    this.logger.log('Sentry error tracking initialized');
  }

  async captureException(exception: unknown, context?: ErrorContext): Promise<string | null> {
    if (!this.isInitialized) {
      this.logger.warn('Error tracking not initialized. Exception not captured.');
      return null;
    }

    try {
      return Sentry.withScope((scope) => {
        if (context?.tags) {
          Object.entries(context.tags).forEach(([key, value]) => {
            scope.setTag(key, value);
          });
        }

        if (context?.user) {
          scope.setUser(context.user);
        }

        if (context?.extra) {
          Object.entries(context.extra).forEach(([key, value]) => {
            scope.setExtra(key, value);
          });
        }

        if (context?.level) {
          scope.setLevel(context.level);
        }

        if (context?.fingerprint) {
          scope.setFingerprint(context.fingerprint);
        }

        return Sentry.captureException(exception);
      });
    } catch (error) {
      this.logger.error('Failed to capture exception in Sentry:', error);
      return null;
    }
  }

  async captureMessage(message: string, level: Sentry.SeverityLevel = 'info', context?: ErrorContext): Promise<string | null> {
    if (!this.isInitialized) {
      return null;
    }

    try {
      return Sentry.withScope((scope) => {
        if (context?.tags) {
          Object.entries(context.tags).forEach(([key, value]) => {
            scope.setTag(key, value);
          });
        }

        if (context?.user) {
          scope.setUser(context.user);
        }

        if (context?.extra) {
          Object.entries(context.extra).forEach(([key, value]) => {
            scope.setExtra(key, value);
          });
        }

        scope.setLevel(level);

        return Sentry.captureMessage(message, level);
      });
    } catch (error) {
      this.logger.error('Failed to capture message in Sentry:', error);
      return null;
    }
  }

  addBreadcrumb(breadcrumb: Sentry.Breadcrumb): void {
    if (this.isInitialized) {
      Sentry.addBreadcrumb(breadcrumb);
    }
  }

  setUser(user: { id: string; email?: string; username?: string }): void {
    if (this.isInitialized) {
      Sentry.setUser(user);
    }
  }

  setTag(key: string, value: string): void {
    if (this.isInitialized) {
      Sentry.setTag(key, value);
    }
  }

  setContext(key: string, context: Record<string, any>): void {
    if (this.isInitialized) {
      Sentry.setContext(key, context);
    }
  }

  async flush(timeout = 2000): Promise<boolean> {
    if (this.isInitialized) {
      return Sentry.flush(timeout);
    }
    return true;
  }

  private sanitizeData(data: any): any {
    if (typeof data !== 'object' || data === null) {
      return data;
    }

    const sensitiveFields = [
      'password', 'token', 'secret', 'key', 'authorization',
      'credit_card', 'ssn', 'social_security', 'passport'
    ];

    const sanitized = Array.isArray(data) ? [] : {};

    for (const [key, value] of Object.entries(data)) {
      const lowerKey = key.toLowerCase();
      
      if (sensitiveFields.some(field => lowerKey.includes(field))) {
        sanitized[key] = '[REDACTED]';
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = this.sanitizeData(value);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }
}