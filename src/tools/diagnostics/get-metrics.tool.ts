import { tool } from 'ai';
import { z } from 'zod';
import { metricsResponseSchema, metricTypeEnum, type MetricsResponse } from '../../schemas';

/**
 * Tool for querying time-series metrics
 * MVP: Returns mock metrics
 * Post-MVP: Will integrate with Prometheus/Datadog MCP server
 */
export const getMetricsTool = tool({
  description:
    'Queries time-series metrics for a service (error rate, latency p95/p99, request throughput, resource usage). Use for quantifying service degradation or validating normal operation.',
  parameters: z.object({
    serviceName: z.string().describe('The name of the Kubernetes service'),
    namespace: z.string().default('default').describe('Kubernetes namespace'),
    metricNames: z
      .array(metricTypeEnum)
      .min(1)
      .describe('List of metric names to query'),
    minutes: z
      .number()
      .min(1)
      .max(120)
      .default(30)
      .describe('Time window in minutes'),
  }),
  execute: async ({ serviceName, namespace, metricNames, minutes }): Promise<MetricsResponse> => {
    try {
      // MVP: Return mock metrics showing degradation
      // Post-MVP: Replace with Prometheus/Datadog MCP server
      // Example: const metrics = await metricsClient.query(serviceName, namespace, metricNames, minutes);

      const now = new Date();
      const start = new Date(now.getTime() - minutes * 60 * 1000);

      // Mock metrics showing service degradation
      const mockMetricsData: Record<string, any> = {
        error_rate: {
          current: 18.5,
          baseline: 0.3,
          trend: 'increasing_sharply',
          unit: '%',
        },
        latency_p95: {
          current: 3200,
          baseline: 150,
          trend: 'increasing',
          unit: 'ms',
        },
        latency_p99: {
          current: 4500,
          baseline: 250,
          trend: 'increasing',
          unit: 'ms',
        },
        throughput: {
          current: 120,
          baseline: 500,
          trend: 'decreasing_sharply',
          unit: 'req/s',
        },
        cpu_usage: {
          current: 85,
          baseline: 45,
          trend: 'stable',
          unit: '%',
        },
        memory_usage: {
          current: 98,
          baseline: 65,
          trend: 'increasing_sharply',
          unit: '%',
        },
      };

      // Filter to requested metrics
      const requestedMetrics: Record<string, any> = {};
      for (const metricName of metricNames) {
        if (mockMetricsData[metricName]) {
          requestedMetrics[metricName] = mockMetricsData[metricName];
        }
      }

      return {
        success: true,
        data: requestedMetrics,
        timeRange: {
          start: start.toISOString(),
          end: now.toISOString(),
          durationMinutes: minutes,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error retrieving metrics',
        code: 'GET_METRICS_FAILED',
      };
    }
  },
});
