import { z } from 'zod';

/**
 * Schema for individual metric value with trend
 */
export const metricValueSchema = z.object({
  current: z.number().describe('Current metric value'),
  baseline: z.number().describe('Baseline/expected value'),
  trend: z
    .enum(['increasing', 'decreasing', 'stable', 'increasing_sharply', 'decreasing_sharply'])
    .describe('Trend direction'),
  unit: z.string().optional().describe('Metric unit (ms, %, requests/s, etc.)'),
});

export type MetricValue = z.infer<typeof metricValueSchema>;

/**
 * Available metric types
 */
export const metricTypeEnum = z.enum([
  'error_rate',
  'latency_p50',
  'latency_p95',
  'latency_p99',
  'throughput',
  'cpu_usage',
  'memory_usage',
  'disk_usage',
  'network_io',
]);

export type MetricType = z.infer<typeof metricTypeEnum>;

/**
 * Schema for metrics query response
 */
export const metricsResponseSchema = z.object({
  success: z.boolean(),
  data: z
    .record(metricTypeEnum, metricValueSchema)
    .optional()
    .describe('Map of metric name to metric value'),
  timeRange: z
    .object({
      start: z.string().datetime(),
      end: z.string().datetime(),
      durationMinutes: z.number().int().min(1),
    })
    .optional()
    .describe('Time range for metrics query'),
  error: z.string().optional(),
  code: z.string().optional(),
});

export type MetricsResponse = z.infer<typeof metricsResponseSchema>;

/**
 * Schema for deployment history entry
 */
export const deploymentEntrySchema = z.object({
  version: z.string().describe('Deployment version/tag'),
  timestamp: z.string().datetime().describe('When deployment occurred'),
  status: z
    .enum(['deployed', 'stable', 'failed', 'rolled_back'])
    .describe('Deployment status'),
  rollbackCandidate: z
    .boolean()
    .describe('Whether this version is suitable for rollback'),
  changeDescription: z
    .string()
    .optional()
    .describe('Brief description of changes'),
});

export type DeploymentEntry = z.infer<typeof deploymentEntrySchema>;

/**
 * Schema for deployment history response
 */
export const deploymentHistoryResponseSchema = z.object({
  success: z.boolean(),
  data: z
    .object({
      deployments: z.array(deploymentEntrySchema),
      currentVersion: z.string().optional(),
    })
    .optional(),
  error: z.string().optional(),
  code: z.string().optional(),
});

export type DeploymentHistoryResponse = z.infer<typeof deploymentHistoryResponseSchema>;
