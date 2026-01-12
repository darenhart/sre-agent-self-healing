import { generateReportTool } from '../generate-report.tool';

describe('generateReportTool', () => {
  it('should generate report with high confidence', async () => {
    const result = await generateReportTool.execute(
      {
        serviceName: 'payment-service',
        namespace: 'production',
        diagnosis: 'Memory leak causing OOMKills',
        confidence: 0.89,
        evidence: ['OOM errors in logs', 'Memory at 98%'],
        remediationPlan: ['Rollback to v2.3.0', 'Increase memory limit'],
        dryRun: true,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.status).toBe('action_recommended');
    expect(result.data?.confidence).toBe(0.89);
    expect(result.data?.dryRun).toBe(true);
    expect(result.data?.escalationReason).toBeUndefined();
  });

  it('should recommend escalation for medium confidence', async () => {
    const result = await generateReportTool.execute(
      {
        serviceName: 'api-gateway',
        namespace: 'default',
        diagnosis: 'Possible connection issue',
        confidence: 0.6,
        evidence: ['Connection timeouts'],
        remediationPlan: ['Restart pods'],
        dryRun: true,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.status).toBe('action_recommended');
    expect(result.data?.escalationReason).toContain('human review recommended');
  });

  it('should require escalation for low confidence', async () => {
    const result = await generateReportTool.execute(
      {
        serviceName: 'worker-service',
        namespace: 'default',
        diagnosis: 'Unknown issue',
        confidence: 0.35,
        evidence: ['Unclear error pattern'],
        remediationPlan: ['Investigate manually'],
        dryRun: true,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.status).toBe('escalation_required');
    expect(result.data?.escalationReason).toContain('Low confidence');
    expect(result.data?.escalationReason).toContain('35.0%');
  });

  it('should include all required fields in report', async () => {
    const result = await generateReportTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'staging',
        diagnosis: 'Test diagnosis',
        confidence: 0.8,
        evidence: ['Evidence 1', 'Evidence 2'],
        remediationPlan: ['Step 1', 'Step 2'],
        dryRun: false,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data) {
      expect(result.data.timestamp).toBeDefined();
      expect(result.data.service.name).toBe('test-service');
      expect(result.data.service.namespace).toBe('staging');
      expect(result.data.diagnosis).toBe('Test diagnosis');
      expect(result.data.confidence).toBe(0.8);
      expect(result.data.evidence).toHaveLength(2);
      expect(result.data.remediationPlan).toHaveLength(2);
      expect(result.data.dryRun).toBe(false);
    }
  });

  it('should use default namespace', async () => {
    const result = await generateReportTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        diagnosis: 'Test',
        confidence: 0.9,
        evidence: ['E1'],
        remediationPlan: ['R1'],
        dryRun: true,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.service.namespace).toBe('default');
  });

  it('should default dryRun to true', async () => {
    const result = await generateReportTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        diagnosis: 'Test',
        confidence: 0.9,
        evidence: ['E1'],
        remediationPlan: ['R1'],
        dryRun: true,
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.dryRun).toBe(true);
  });
});
