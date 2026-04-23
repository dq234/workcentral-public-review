import { supabase } from '@/integrations/supabase/client';

export interface PaymentRetryConfig {
  maxAttempts: number;
  retryDelays: number[]; // Minutes between retries
  gracePeriod: number; // Days before suspending service
}

export interface PaymentRetryLog {
  id: string;
  paymentId: string;
  attemptNumber: number;
  status: 'pending' | 'success' | 'failed';
  errorMessage?: string;
  nextRetryAt?: string;
  attemptedAt: string;
  createdAt: string;
}

export class PaymentRetryService {
  private static readonly DEFAULT_CONFIG: PaymentRetryConfig = {
    maxAttempts: 5,
    retryDelays: [60, 360, 1440, 2880, 4320], // 1hr, 6hr, 1day, 2days, 3days
    gracePeriod: 7 // 7 days
  };

  /**
   * Schedule payment retry
   */
  static async scheduleRetry(
    paymentId: string,
    attemptNumber: number,
    errorMessage?: string,
    config: PaymentRetryConfig = this.DEFAULT_CONFIG
  ): Promise<PaymentRetryLog> {
    const nextRetryDelay = config.retryDelays[attemptNumber - 1] || config.retryDelays[config.retryDelays.length - 1];
    const nextRetryAt = new Date();
    nextRetryAt.setMinutes(nextRetryAt.getMinutes() + nextRetryDelay);

    const { data, error } = await supabase
      .from('payment_retry_log')
      .insert({
        payment_id: paymentId,
        attempt_number: attemptNumber,
        status: 'pending',
        error_message: errorMessage,
        next_retry_at: nextRetryAt.toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    return this.mapDatabaseRetryLog(data);
  }

  /**
   * Mark retry attempt as completed
   */
  static async markRetryCompleted(
    retryLogId: string,
    status: 'success' | 'failed',
    errorMessage?: string
  ): Promise<void> {
    const { error } = await supabase
      .from('payment_retry_log')
      .update({
        status,
        error_message: errorMessage,
        attempted_at: new Date().toISOString()
      })
      .eq('id', retryLogId);

    if (error) throw error;
  }

  /**
   * Get pending retries that are due
   */
  static async getPendingRetries(): Promise<PaymentRetryLog[]> {
    const { data, error } = await supabase
      .from('payment_retry_log')
      .select('*')
      .eq('status', 'pending')
      .lte('next_retry_at', new Date().toISOString())
      .order('next_retry_at', { ascending: true });

    if (error) throw error;

    return data.map(this.mapDatabaseRetryLog);
  }

  /**
   * Get retry history for a payment
   */
  static async getPaymentRetryHistory(paymentId: string): Promise<PaymentRetryLog[]> {
    const { data, error } = await supabase
      .from('payment_retry_log')
      .select('*')
      .eq('payment_id', paymentId)
      .order('attempt_number', { ascending: true });

    if (error) throw error;

    return data.map(this.mapDatabaseRetryLog);
  }

  /**
   * Check if payment should be retried
   */
  static shouldRetryPayment(
    attemptNumber: number,
    config: PaymentRetryConfig = this.DEFAULT_CONFIG
  ): boolean {
    return attemptNumber <= config.maxAttempts;
  }

  /**
   * Calculate next retry time
   */
  static calculateNextRetryTime(
    attemptNumber: number,
    config: PaymentRetryConfig = this.DEFAULT_CONFIG
  ): Date {
    const delayIndex = Math.min(attemptNumber - 1, config.retryDelays.length - 1);
    const delayMinutes = config.retryDelays[delayIndex];
    
    const nextRetry = new Date();
    nextRetry.setMinutes(nextRetry.getMinutes() + delayMinutes);
    
    return nextRetry;
  }

  /**
   * Get retry statistics
   */
  static async getRetryStatistics(
    startDate?: Date,
    endDate?: Date
  ): Promise<{
    totalRetries: number;
    successfulRetries: number;
    failedRetries: number;
    pendingRetries: number;
    successRate: number;
  }> {
    let query = supabase
      .from('payment_retry_log')
      .select('status');

    if (startDate) {
      query = query.gte('created_at', startDate.toISOString());
    }

    if (endDate) {
      query = query.lte('created_at', endDate.toISOString());
    }

    const { data, error } = await query;

    if (error) throw error;

    const stats = data.reduce(
      (acc, log) => {
        acc.totalRetries++;
        switch (log.status) {
          case 'success':
            acc.successfulRetries++;
            break;
          case 'failed':
            acc.failedRetries++;
            break;
          case 'pending':
            acc.pendingRetries++;
            break;
        }
        return acc;
      },
      {
        totalRetries: 0,
        successfulRetries: 0,
        failedRetries: 0,
        pendingRetries: 0,
        successRate: 0
      }
    );

    stats.successRate = stats.totalRetries > 0 
      ? (stats.successfulRetries / stats.totalRetries) * 100 
      : 0;

    return stats;
  }

  /**
   * Create billing grace period notification
   */
  static async createGracePeriodNotification(
    workspaceId: string,
    paymentId: string,
    daysRemaining: number
  ): Promise<void> {
    // This would integrate with your notification system
    console.log(`Grace period notification: ${daysRemaining} days remaining for payment ${paymentId}`);
  }

  /**
   * Check if account should be suspended
   */
  static async shouldSuspendAccount(
    paymentId: string,
    config: PaymentRetryConfig = this.DEFAULT_CONFIG
  ): Promise<boolean> {
    const retryHistory = await this.getPaymentRetryHistory(paymentId);
    
    if (retryHistory.length === 0) return false;

    const lastRetry = retryHistory[retryHistory.length - 1];
    const lastRetryDate = new Date(lastRetry.attemptedAt);
    const daysSinceLastRetry = (Date.now() - lastRetryDate.getTime()) / (1000 * 60 * 60 * 24);

    return daysSinceLastRetry > config.gracePeriod;
  }

  /**
   * Format retry schedule for display
   */
  static formatRetrySchedule(config: PaymentRetryConfig = this.DEFAULT_CONFIG): string[] {
    return config.retryDelays.map((minutes, index) => {
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);
      
      if (days > 0) {
        return `Attempt ${index + 1}: ${days} day${days > 1 ? 's' : ''}`;
      } else if (hours > 0) {
        return `Attempt ${index + 1}: ${hours} hour${hours > 1 ? 's' : ''}`;
      } else {
        return `Attempt ${index + 1}: ${minutes} minute${minutes > 1 ? 's' : ''}`;
      }
    });
  }

  /**
   * Map database retry log to PaymentRetryLog interface
   */
  private static mapDatabaseRetryLog(dbLog: any): PaymentRetryLog {
    return {
      id: dbLog.id,
      paymentId: dbLog.payment_id,
      attemptNumber: dbLog.attempt_number,
      status: dbLog.status,
      errorMessage: dbLog.error_message,
      nextRetryAt: dbLog.next_retry_at,
      attemptedAt: dbLog.attempted_at,
      createdAt: dbLog.created_at
    };
  }
}