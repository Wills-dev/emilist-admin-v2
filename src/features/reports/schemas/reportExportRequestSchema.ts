import { z } from 'zod';
export const reportExportRequestSchema = z
  .object({
    report: z.enum([
      'job_success',
      'platform_churn',
      'user_acquisition',
      'daily_active_users',
      'material_sales',
      'subscription_performance',
    ]),
    startDate: z.iso.date(),
    endDate: z.iso.date(),
    format: z.enum(['pdf', 'csv', 'md']),
  })
  .refine((value) => value.startDate <= value.endDate, {
    path: ['endDate'],
    message: 'End date must be on or after the start date.',
  });
export type ReportExportRequest = z.infer<typeof reportExportRequestSchema>;
export const REPORT_EXPORT_TYPES = {
  pdf: 'application/pdf',
  csv: 'text/csv',
  md: 'text/markdown',
} as const;

export const REPORT_EXPORT_KEYS = {
  churn: 'platform_churn',
  acquisition: 'user_acquisition',
  'job-success': 'job_success',
  'active-users': 'daily_active_users',
  materials: 'material_sales',
  subscriptions: 'subscription_performance',
} as const;
