import { tool } from 'ai';
import { z } from 'zod';
import { logsResponseSchema, type LogsResponse } from '../../schemas';

/**
 * Tool for fetching recent logs from Kubernetes service
 * MVP: Returns mock logs
 * Post-MVP: Will integrate with K8s MCP server or logging platform
 */
export const getRecentLogsTool = tool({
  description:
    'Fetches logs from a Kubernetes service for the specified time window. Supports filtering by severity level. Use for investigating errors, crashes, or unexpected behavior.',
  parameters: z.object({
    serviceName: z.string().describe('The name of the Kubernetes service'),
    namespace: z.string().default('default').describe('Kubernetes namespace'),
    minutes: z
      .number()
      .min(1)
      .max(60)
      .default(10)
      .describe('Look back N minutes'),
    severity: z
      .enum(['ERROR', 'WARN', 'INFO', 'DEBUG'])
      .optional()
      .describe('Filter by log severity level'),
  }),
  execute: async ({ serviceName, namespace, minutes, severity }): Promise<LogsResponse> => {
    try {
      // MVP: Return mock logs simulating OOM errors
      // Post-MVP: Replace with K8s MCP server or Datadog/Prometheus integration
      // Example: const logs = await loggingClient.getLogs(serviceName, namespace, minutes, severity);

      const now = new Date();
      const mockLogs = [
        {
          timestamp: new Date(now.getTime() - 15 * 60 * 1000).toISOString(),
          level: 'ERROR' as const,
          message: 'OutOfMemoryError: Java heap space exhausted',
          source: `${serviceName}-pod-1`,
        },
        {
          timestamp: new Date(now.getTime() - 14 * 60 * 1000).toISOString(),
          level: 'ERROR' as const,
          message: 'Pod OOMKilled by kubelet',
          source: `${serviceName}-pod-1`,
        },
        {
          timestamp: new Date(now.getTime() - 13 * 60 * 1000).toISOString(),
          level: 'INFO' as const,
          message: 'Pod restarted (attempt 5)',
          source: `${serviceName}-pod-1`,
        },
        {
          timestamp: new Date(now.getTime() - 10 * 60 * 1000).toISOString(),
          level: 'ERROR' as const,
          message: 'OutOfMemoryError: GC overhead limit exceeded',
          source: `${serviceName}-pod-2`,
        },
        {
          timestamp: new Date(now.getTime() - 5 * 60 * 1000).toISOString(),
          level: 'WARN' as const,
          message: 'Memory usage at 98% of limit',
          source: `${serviceName}-pod-2`,
        },
      ];

      // Apply severity filter if provided
      const filteredLogs = severity
        ? mockLogs.filter((log) => log.level === severity)
        : mockLogs;

      return {
        success: true,
        data: {
          logs: filteredLogs,
          totalCount: filteredLogs.length,
          truncated: false,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error retrieving logs',
        code: 'GET_RECENT_LOGS_FAILED',
      };
    }
  },
});
