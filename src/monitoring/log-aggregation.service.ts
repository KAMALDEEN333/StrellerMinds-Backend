import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class LogAggregationService {
  private readonly logDirectory = 'logs';

  /**
   * Analyze logs for patterns and anomalies
   */
  async analyzeLogs(timeWindow: number = 3600000): Promise<Record<string, any>> {
    try {
      // Read log files
      const logFiles = await this.getLogFiles();
      
      // Parse logs within the time window
      const logs = await this.parseLogs(logFiles, timeWindow);
      
      // Analyze patterns
      const patterns = this.analyzeLogPatterns(logs);
      
      return {
        timestamp: new Date().toISOString(),
        timeWindow: timeWindow / 1000, // Convert to seconds
        summary: {
          totalLogs: logs.length,
          errorCount: logs.filter(log => log.level === 'error').length,
          warningCount: logs.filter(log => log.level === 'warn').length,
          infoCount: logs.filter(log => log.level === 'info').length,
        },
        patterns,
        recommendations: this.generateRecommendations(patterns),
      };
    } catch (error: any) {
      return {
        timestamp: new Date().toISOString(),
        error: 'Failed to analyze logs',
        message: error.message,
      };
    }
  }

  /**
   * Get recent error logs
   */
  async getRecentErrors(limit: number = 50): Promise<any[]> {
    try {
      const logFiles = await this.getLogFiles();
      const errors = [];
      
      // Look for error logs in files
      for (const file of logFiles) {
        if (file.includes('error')) {
          const content = fs.readFileSync(file, 'utf8');
          const lines = content.split('\n').filter((line: string) => line.trim() !== '');
          
          for (const line of lines) {
            try {
              const log = JSON.parse(line);
              if (log.level === 'error') {
                errors.push(log);
                if (errors.length >= limit) break;
              }
            } catch (parseError) {
              // Skip malformed log lines
            }
          }
          
          if (errors.length >= limit) break;
        }
      }
      
      // Sort by timestamp and limit
      return errors
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, limit);
    } catch (error: any) {
      return [{
        timestamp: new Date().toISOString(),
        level: 'error',
        message: 'Failed to retrieve error logs',
        error: error.message,
      }];
    }
  }

  /**
   * Get log files
   */
  private async getLogFiles(): Promise<string[]> {
    try {
      if (!fs.existsSync(this.logDirectory)) {
        return [];
      }
      
      const files = fs.readdirSync(this.logDirectory);
      return files
        .filter((file: string) => file.endsWith('.log'))
        .map((file: string) => path.join(this.logDirectory, file));
    } catch (error: any) {
      return [];
    }
  }

  /**
   * Parse logs from files within a time window
   */
  private async parseLogs(files: string[], timeWindow: number): Promise<any[]> {
    const cutoffTime = Date.now() - timeWindow;
    const logs = [];
    
    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf8');
        const lines = content.split('\n').filter((line: string) => line.trim() !== '');
        
        for (const line of lines) {
          try {
            const log = JSON.parse(line);
            const logTime = new Date(log.timestamp).getTime();
            
            if (logTime >= cutoffTime) {
              logs.push(log);
            }
          } catch (parseError) {
            // Skip malformed log lines
          }
        }
      } catch (error) {
        // Skip files that can't be read
      }
    }
    
    return logs;
  }

  /**
   * Analyze log patterns
   */
  private analyzeLogPatterns(logs: any[]): Record<string, any> {
    const errorPatterns: Record<string, number> = {};
    const warningPatterns: Record<string, number> = {};
    const businessEvents: Record<string, number> = {};
    
    for (const log of logs) {
      // Analyze errors
      if (log.level === 'error') {
        const message = log.message || 'Unknown error';
        errorPatterns[message] = (errorPatterns[message] || 0) + 1;
      }
      
      // Analyze warnings
      if (log.level === 'warn') {
        const message = log.message || 'Unknown warning';
        warningPatterns[message] = (warningPatterns[message] || 0) + 1;
      }
      
      // Analyze business events
      if (log.type === 'business_event') {
        const event = log.message || 'Unknown event';
        businessEvents[event] = (businessEvents[event] || 0) + 1;
      }
    }
    
    return {
      topErrors: Object.entries(errorPatterns)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([message, count]) => ({ message, count })),
      topWarnings: Object.entries(warningPatterns)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([message, count]) => ({ message, count })),
      businessEvents: Object.entries(businessEvents)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([event, count]) => ({ event, count })),
    };
  }

  /**
   * Generate recommendations based on log patterns
   */
  private generateRecommendations(patterns: Record<string, any>): string[] {
    const recommendations = [];
    
    // Check for frequent errors
    if (patterns.topErrors && patterns.topErrors.length > 0) {
      const frequentErrors = patterns.topErrors.filter((item: any) => item.count > 5);
      if (frequentErrors.length > 0) {
        recommendations.push('Investigate frequent error patterns in the application');
      }
    }
    
    // Check for frequent warnings
    if (patterns.topWarnings && patterns.topWarnings.length > 0) {
      const frequentWarnings = patterns.topWarnings.filter((item: any) => item.count > 10);
      if (frequentWarnings.length > 0) {
        recommendations.push('Review frequent warning messages to identify potential issues');
      }
    }
    
    // Add general recommendations
    recommendations.push('Monitor error rates and set up alerts for anomalies');
    recommendations.push('Regularly review business event logs for insights');
    
    return recommendations;
  }
}