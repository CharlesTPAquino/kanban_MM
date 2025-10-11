/**
 * Enterprise Logging System
 * Structured logging with different levels and contexts
 */

import { LOG_LEVELS } from '../constants';

export interface LogContext {
  userId?: string;
  sessionId?: string;
  requestId?: string;
  component?: string;
  action?: string;
  metadata?: Record<string, any>;
}

export interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
  context?: LogContext;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

class Logger {
  private isDevelopment = import.meta.env.DEV;
  private logLevel: string = this.isDevelopment ? LOG_LEVELS.DEBUG : LOG_LEVELS.INFO;

  private formatMessage(level: string, message: string, context?: LogContext, error?: Error): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : undefined,
    };
  }

  private shouldLog(level: string): boolean {
    const levels = [LOG_LEVELS.ERROR, LOG_LEVELS.WARN, LOG_LEVELS.INFO, LOG_LEVELS.DEBUG];
    const currentLevelIndex = levels.indexOf(this.logLevel);
    const messageLevelIndex = levels.indexOf(level);
    
    return messageLevelIndex <= currentLevelIndex;
  }

  private output(level: string, message: string, context?: LogContext, error?: Error): void {
    if (!this.shouldLog(level)) return;

    const logEntry = this.formatMessage(level, message, context, error);
    
    if (this.isDevelopment) {
      // Console output for development
      const style = this.getConsoleStyle(level);
      console.log(`%c[${level.toUpperCase()}]`, style, message, context || '', error || '');
    } else {
      // Structured logging for production
      console.log(JSON.stringify(logEntry));
    }

    // Send to external logging service in production
    if (!this.isDevelopment) {
      this.sendToLoggingService(logEntry);
    }
  }

  private getConsoleStyle(level: string): string {
    const styles = {
      [LOG_LEVELS.ERROR]: 'color: #ef4444; font-weight: bold;',
      [LOG_LEVELS.WARN]: 'color: #f59e0b; font-weight: bold;',
      [LOG_LEVELS.INFO]: 'color: #3b82f6; font-weight: bold;',
      [LOG_LEVELS.DEBUG]: 'color: #6b7280; font-weight: bold;',
    };
    
    return styles[level as keyof typeof styles] || 'color: #000;';
  }

  private async sendToLoggingService(logEntry: LogEntry): Promise<void> {
    try {
      // In a real enterprise environment, this would send to:
      // - ELK Stack (Elasticsearch, Logstash, Kibana)
      // - Splunk
      // - DataDog
      // - New Relic
      // - CloudWatch
      
      // For now, we'll just store in localStorage for demo
      const logs = JSON.parse(localStorage.getItem('app_logs') || '[]');
      logs.push(logEntry);
      
      // Keep only last 1000 logs
      if (logs.length > 1000) {
        logs.splice(0, logs.length - 1000);
      }
      
      localStorage.setItem('app_logs', JSON.stringify(logs));
    } catch (error) {
      console.error('Failed to send log to logging service:', error);
    }
  }

  error(message: string, context?: LogContext, error?: Error): void {
    this.output(LOG_LEVELS.ERROR, message, context, error);
  }

  warn(message: string, context?: LogContext): void {
    this.output(LOG_LEVELS.WARN, message, context);
  }

  info(message: string, context?: LogContext): void {
    this.output(LOG_LEVELS.INFO, message, context);
  }

  debug(message: string, context?: LogContext): void {
    this.output(LOG_LEVELS.DEBUG, message, context);
  }

  // Convenience methods for common scenarios
  apiCall(method: string, endpoint: string, status: number, duration?: number): void {
    this.info(`API ${method} ${endpoint}`, {
      component: 'api',
      action: 'api_call',
      metadata: { method, endpoint, status, duration },
    });
  }

  userAction(action: string, context?: LogContext): void {
    this.info(`User action: ${action}`, {
      ...context,
      component: 'user',
      action,
    });
  }

  performance(operation: string, duration: number, context?: LogContext): void {
    this.info(`Performance: ${operation}`, {
      ...context,
      component: 'performance',
      action: operation,
      metadata: { duration },
    });
  }
}

// Export singleton instance
export const logger = new Logger();

// Export types for use in other modules
export type { LogContext, LogEntry };
