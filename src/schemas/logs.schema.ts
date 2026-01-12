import { z } from 'zod';

/**
 * Schema for log entry from Kubernetes pod
 */
export const logEntrySchema = z.object({
  timestamp: z.string().datetime().describe('Log entry timestamp'),

  level: z
    .enum(['ERROR', 'WARN', 'INFO', 'DEBUG', 'TRACE'])
    .describe('Log severity level'),

  message: z.string().describe('Log message content'),

  source: z
    .string()
    .optional()
    .describe('Source of the log (pod name, container name)'),

  metadata: z
    .record(z.unknown())
    .optional()
    .describe('Additional structured log metadata'),
});

export type LogEntry = z.infer<typeof logEntrySchema>;

/**
 * Schema for log retrieval response
 */
export const logsResponseSchema = z.object({
  success: z.boolean(),
  data: z
    .object({
      logs: z.array(logEntrySchema),
      totalCount: z.number().int().min(0),
      truncated: z.boolean().describe('Whether results were truncated'),
    })
    .optional(),
  error: z.string().optional(),
  code: z.string().optional(),
});

export type LogsResponse = z.infer<typeof logsResponseSchema>;

/**
 * Schema for error pattern analysis result
 */
export const errorPatternSchema = z.object({
  pattern: z.string().describe('Identified error pattern'),
  count: z.number().int().min(0).describe('Number of occurrences'),
  percentage: z.number().min(0).max(100).describe('Percentage of total errors'),
  examples: z
    .array(z.string())
    .max(3)
    .optional()
    .describe('Example log messages'),
});

export type ErrorPattern = z.infer<typeof errorPatternSchema>;

/**
 * Schema for error pattern analysis response
 */
export const errorPatternAnalysisSchema = z.object({
  success: z.boolean(),
  data: z
    .object({
      patterns: z.array(errorPatternSchema),
      recommendation: z
        .string()
        .describe('Recommendation based on dominant patterns'),
      totalAnalyzed: z.number().int().min(0),
    })
    .optional(),
  error: z.string().optional(),
  code: z.string().optional(),
});

export type ErrorPatternAnalysis = z.infer<typeof errorPatternAnalysisSchema>;
