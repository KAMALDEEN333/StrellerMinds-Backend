import { Injectable, Logger } from '@nestjs/common';
import { TraceData, LogEntry } from '../interfaces/observability.interface';
import { CustomLoggerService } from './logger.service';

@Injectable()
export class TracingService {
  private readonly logger = new Logger(TracingService.name);
  private traces: TraceData[] = [];
  private readonly maxTraces = 1000;

  constructor(private readonly customLogger: CustomLoggerService) {}

  /**
   * Start a new trace/span
   * @param operationName - Name of the operation being traced
   * @param tags - Optional tags to associate with the trace
   * @returns Trace ID and Span ID
   */
  startTrace(operationName: string, tags?: Record<string, any>): { traceId: string; spanId: string } {
    const traceId = this.generateId();
    const spanId = this.generateId();

    const trace: TraceData = {
      traceId,
      spanId,
      operationName,
      startTime: new Date(),
      duration: 0,
      tags: tags || {},
      logs: []
    };

    this.traces.push(trace);

    // Keep only recent traces
    if (this.traces.length > this.maxTraces) {
      this.traces = this.traces.slice(-this.maxTraces);
    }

    this.logger.debug(`Started trace: ${traceId} for operation: ${operationName}`);
    
    return { traceId, spanId };
  }

  /**
   * End a trace/span
   * @param traceId - The trace ID
   * @param spanId - The span ID
   * @param tags - Optional tags to add at the end of the trace
   */
  endTrace(traceId: string, spanId: string, tags?: Record<string, any>): void {
    const trace = this.traces.find(t => t.traceId === traceId && t.spanId === spanId);
    if (!trace) {
      this.logger.warn(`Trace not found: ${traceId}`);
      return;
    }

    trace.endTime = new Date();
    trace.duration = trace.endTime.getTime() - trace.startTime.getTime();
    
    if (tags) {
      trace.tags = { ...trace.tags, ...tags };
    }

    this.logger.debug(`Ended trace: ${traceId}, duration: ${trace.duration}ms`);
  }

  /**
   * Add a log entry to a trace
   * @param traceId - The trace ID
   * @param spanId - The span ID
   * @param logEntry - The log entry to add
   */
  addTraceLog(traceId: string, spanId: string, logEntry: Omit<LogEntry, 'timestamp'>): void {
    const trace = this.traces.find(t => t.traceId === traceId && t.spanId === spanId);
    if (!trace) {
      this.logger.warn(`Trace not found when adding log: ${traceId}`);
      return;
    }

    trace.logs.push({
      timestamp: new Date(),
      ...logEntry
    });
  }

  /**
   * Get traces by trace ID
   * @param traceId - The trace ID to search for
   * @returns Array of traces with the given trace ID
   */
  getTracesById(traceId: string): TraceData[] {
    return this.traces.filter(t => t.traceId === traceId);
  }

  /**
   * Get traces by operation name
   * @param operationName - The operation name to search for
   * @returns Array of traces with the given operation name
   */
  getTracesByOperation(operationName: string): TraceData[] {
    return this.traces.filter(t => t.operationName === operationName);
  }

  /**
   * Get traces within a time range
   * @param startTime - Start time
   * @param endTime - End time
   * @returns Array of traces within the time range
   */
  getTracesByTimeRange(startTime: Date, endTime: Date): TraceData[] {
    return this.traces.filter(t => 
      t.startTime >= startTime && 
      (!t.endTime || t.endTime <= endTime)
    );
  }

  /**
   * Get trace statistics
   * @returns Statistics about traces
   */
  getTraceStats(): { 
    total: number; 
    averageDuration: number;
    operations: Record<string, number>;
  } {
    const total = this.traces.length;
    const totalDuration = this.traces.reduce((sum, trace) => sum + trace.duration, 0);
    const averageDuration = total > 0 ? totalDuration / total : 0;
    
    const operations: Record<string, number> = {};
    this.traces.forEach(trace => {
      operations[trace.operationName] = (operations[trace.operationName] || 0) + 1;
    });

    return {
      total,
      averageDuration,
      operations
    };
  }

  /**
   * Generate a unique ID for traces and spans
   * @returns A unique ID
   */
  private generateId(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }
}