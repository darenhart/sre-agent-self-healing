import { getMetricsTool } from '../get-metrics.tool';

describe('getMetricsTool', () => {
  it('should successfully retrieve metrics', async () => {
    const result = await getMetricsTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        metricNames: ['error_rate', 'latency_p95'],
        minutes: 30,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.timeRange).toBeDefined();
  });

  it('should return requested metrics only', async () => {
    const requestedMetrics = ['error_rate', 'throughput'] as const;
    const result = await getMetricsTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        metricNames: [...requestedMetrics],
        minutes: 15,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data) {
      const returnedMetrics = Object.keys(result.data);
      expect(returnedMetrics.length).toBeLessThanOrEqual(requestedMetrics.length);
      for (const metric of returnedMetrics) {
        expect(requestedMetrics).toContain(metric);
      }
    }
  });

  it('should include metric values with trend', async () => {
    const result = await getMetricsTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        metricNames: ['latency_p95'],
        minutes: 20,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data && result.data.latency_p95) {
      const metric = result.data.latency_p95;
      expect(metric.current).toBeDefined();
      expect(metric.baseline).toBeDefined();
      expect(metric.trend).toBeDefined();
      expect([
        'increasing',
        'decreasing',
        'stable',
        'increasing_sharply',
        'decreasing_sharply',
      ]).toContain(metric.trend);
    }
  });

  it('should include time range in response', async () => {
    const minutes = 30;
    const result = await getMetricsTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        metricNames: ['error_rate'],
        minutes,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.timeRange).toBeDefined();
    expect(result.timeRange?.durationMinutes).toBe(minutes);
  });
});
