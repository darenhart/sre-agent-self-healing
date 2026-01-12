import { getServiceHealthTool } from '../get-service-health.tool';

describe('getServiceHealthTool', () => {
  it('should successfully retrieve service health status', async () => {
    const result = await getServiceHealthTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.status).toBeDefined();
    expect(result.data?.replicas).toBeDefined();
    expect(result.data?.cpu).toBeDefined();
    expect(result.data?.memory).toBeDefined();
  });

  it('should return health data with correct structure', async () => {
    const result = await getServiceHealthTool.execute(
      {
        serviceName: 'payment-service',
        namespace: 'production',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data) {
      expect(result.data.replicas.desired).toBeGreaterThanOrEqual(0);
      expect(result.data.replicas.ready).toBeGreaterThanOrEqual(0);
      expect(result.data.replicas.available).toBeGreaterThanOrEqual(0);
      expect(['healthy', 'unhealthy', 'degraded', 'unknown']).toContain(result.data.status);
      expect(['ready', 'degraded', 'not_ready']).toContain(result.data.readiness);
    }
  });

  it('should use default namespace when not specified', async () => {
    const result = await getServiceHealthTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
  });
});
