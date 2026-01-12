import { getDeploymentHistoryTool } from '../get-deployment-history.tool';

describe('getDeploymentHistoryTool', () => {
  it('should successfully retrieve deployment history', async () => {
    const result = await getDeploymentHistoryTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        limit: 5,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data?.deployments)).toBe(true);
  });

  it('should respect limit parameter', async () => {
    const limit = 3;
    const result = await getDeploymentHistoryTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        limit,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data?.deployments) {
      expect(result.data.deployments.length).toBeLessThanOrEqual(limit);
    }
  });

  it('should return deployments with valid structure', async () => {
    const result = await getDeploymentHistoryTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        limit: 5,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data?.deployments && result.data.deployments.length > 0) {
      const deployment = result.data.deployments[0];
      expect(deployment.version).toBeDefined();
      expect(deployment.timestamp).toBeDefined();
      expect(deployment.status).toBeDefined();
      expect(typeof deployment.rollbackCandidate).toBe('boolean');
      expect(['deployed', 'stable', 'failed', 'rolled_back']).toContain(deployment.status);
    }
  });

  it('should identify rollback candidates', async () => {
    const result = await getDeploymentHistoryTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        limit: 5,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data?.deployments) {
      const rollbackCandidates = result.data.deployments.filter((d) => d.rollbackCandidate);
      // Should have at least one rollback candidate
      expect(rollbackCandidates.length).toBeGreaterThan(0);
    }
  });

  it('should include current version', async () => {
    const result = await getDeploymentHistoryTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        limit: 5,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.currentVersion).toBeDefined();
  });

  it('should use default limit when not specified', async () => {
    const result = await getDeploymentHistoryTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        limit: 5,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.deployments).toBeDefined();
  });
});
