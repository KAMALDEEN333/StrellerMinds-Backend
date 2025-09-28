import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { trace, context, Span } from '@opentelemetry/api';

@Injectable()
export class TracingService implements OnModuleInit, OnModuleDestroy {
  private tracer: any;

  async onModuleInit() {
    // Initialize tracer - in a real implementation, this would connect to an OpenTelemetry collector
    this.tracer = trace.getTracer('strellerminds-backend');
  }

  async onModuleDestroy() {
    // Clean up tracing resources
  }

  /**
   * Start a new span for tracking a request flow
   */
  startSpan(name: string, attributes?: Record<string, any>): Span {
    const span = this.tracer.startSpan(name, { attributes });
    return span;
  }

  /**
   * Start a span and automatically wrap the execution in it
   */
  async traceExecution<T>(
    name: string,
    fn: () => Promise<T>,
    attributes?: Record<string, any>
  ): Promise<T> {
    const span = this.startSpan(name, attributes);
    
    try {
      const result = await fn();
      span.setAttribute('status', 'success');
      return result;
    } catch (error: any) {
      span.setAttribute('status', 'error');
      span.setAttribute('error.message', error.message);
      span.setAttribute('error.stack', error.stack);
      throw error;
    } finally {
      span.end();
    }
  }

  /**
   * Add attributes to the current span
   */
  addAttributes(attributes: Record<string, any>): void {
    const span = trace.getSpan(context.active());
    if (span) {
      span.setAttributes(attributes);
    }
  }

  /**
   * Add an event to the current span
   */
  addEvent(name: string, attributes?: Record<string, any>): void {
    const span = trace.getSpan(context.active());
    if (span) {
      span.addEvent(name, attributes);
    }
  }

  /**
   * Record an exception in the current span
   */
  recordException(error: Error): void {
    const span = trace.getSpan(context.active());
    if (span) {
      span.setAttribute('error', true);
      span.setAttribute('error.message', error.message);
      span.setAttribute('error.stack', error.stack);
    }
  }
}