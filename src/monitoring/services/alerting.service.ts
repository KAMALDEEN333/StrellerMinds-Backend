import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface AlertData {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  metadata?: Record<string, any>;
  timestamp?: string;
}

@Injectable()
export class AlertingService {
  private readonly logger = new Logger(AlertingService.name);

  constructor(private readonly configService: ConfigService) {}

  async sendAlert(type: string, data: any): Promise<void> {
    const alertData: AlertData = {
      type,
      severity: this.determineSeverity(type, data),
      message: this.formatAlertMessage(type, data),
      metadata: data,
      timestamp: new Date().toISOString(),
    };

    // Send to multiple channels
    await Promise.allSettled([
      this.sendSlackAlert(alertData),
      this.sendWebhookAlert(alertData),
      this.sendEmailAlert(alertData),
    ]);
  }

  private async sendSlackAlert(alert: AlertData): Promise<void> {
    const webhookUrl = this.configService.get<string>('SLACK_WEBHOOK_URL');
    if (!webhookUrl) return;

    try {
      const payload = {
        text: `🚨 ${alert.severity.toUpperCase()} Alert: ${alert.type}`,
        attachments: [
          {
            color: this.getSeverityColor(alert.severity),
            fields: [
              {
                title: 'Message',
                value: alert.message,
                short: false,
              },
              {
                title: 'Severity',
                value: alert.severity.toUpperCase(),
                short: true,
              },
              {
                title: 'Timestamp',
                value: alert.timestamp,
                short: true,
              },
            ],
          },
        ],
      };

      await axios.post(webhookUrl, payload);
      this.logger.debug(`Slack alert sent for ${alert.type}`);
    } catch (error) {
      this.logger.error('Failed to send Slack alert:', error);
    }
  }

  private async sendWebhookAlert(alert: AlertData): Promise<void> {
    const webhookUrl = this.configService.get<string>('ALERT_WEBHOOK_URL');
    if (!webhookUrl) return;

    try {
      await axios.post(webhookUrl, alert, {
        headers: {
          'Content-Type': 'application/json',
          'X-Alert-Source': 'nestjs-app',
        },
        timeout: 5000,
      });

      this.logger.debug(`Webhook alert sent for ${alert.type}`);
    } catch (error) {
      this.logger.error('Failed to send webhook alert:', error);
    }
  }

  private async sendEmailAlert(alert: AlertData): Promise<void> {
    // Implementation depends on your email service
    // This is a placeholder for email alerting
    if (alert.severity === 'critical') {
      this.logger.warn(`CRITICAL ALERT: ${alert.message}`);
    }
  }

  private determineSeverity(type: string, data: any): AlertData['severity'] {
    const criticalTypes = ['CRITICAL_ERROR', 'DATABASE_DOWN', 'SERVICE_UNAVAILABLE'];
    const highTypes = ['HIGH_ERROR_RATE', 'SLOW_RESPONSE', 'MEMORY_LEAK'];
    const mediumTypes = ['VALIDATION_ERROR', 'RATE_LIMIT_EXCEEDED'];

    if (criticalTypes.includes(type)) return 'critical';
    if (highTypes.includes(type)) return 'high';
    if (mediumTypes.includes(type)) return 'medium';
    
    // Check data for severity indicators
    if (data.statusCode >= 500) return 'high';
    if (data.statusCode >= 400) return 'medium';
    
    return 'low';
  }

  private formatAlertMessage(type: string, data: any): string {
    switch (type) {
      case 'CRITICAL_ERROR':
        return `Critical error occurred: ${data.message} (${data.errorCode})`;
      case 'HIGH_ERROR_RATE':
        return `High error rate detected: ${data.errorRate}% in the last ${data.timeWindow}`;
      case 'SLOW_RESPONSE':
        return `Slow response detected: ${data.duration}ms for ${data.endpoint}`;
      default:
        return `Alert: ${type} - ${JSON.stringify(data)}`;
    }
  }

  private getSeverityColor(severity: AlertData['severity']): string {
    const colors = {
      low: '#36a64f',      // Green
      medium: '#ff9500',   // Orange
      high: '#ff0000',     // Red
      critical: '#8b0000', // Dark Red
    };
    
    return colors[severity];
  }
}