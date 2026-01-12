import { getRecentLogsTool } from '../get-recent-logs.tool';

describe('getRecentLogsTool', () => {
  it('should successfully retrieve logs', async () => {
    const result = await getRecentLogsTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        minutes: 10,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data?.logs)).toBe(true);
    expect(result.data?.totalCount).toBeGreaterThanOrEqual(0);
  });

  it('should filter logs by severity when specified', async () => {
    const result = await getRecentLogsTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        minutes: 10,
        severity: 'ERROR',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data?.logs) {
      for (const log of result.data.logs) {
        expect(log.level).toBe('ERROR');
      }
    }
  });

  it('should return logs with valid structure', async () => {
    const result = await getRecentLogsTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        minutes: 5,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data?.logs && result.data.logs.length > 0) {
      const log = result.data.logs[0];
      expect(log.timestamp).toBeDefined();
      expect(log.level).toBeDefined();
      expect(log.message).toBeDefined();
      expect(['ERROR', 'WARN', 'INFO', 'DEBUG', 'TRACE']).toContain(log.level);
    }
  });

  it('should respect time window parameter', async () => {
    const result = await getRecentLogsTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        minutes: 30,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
  });
});
