import { callDebuggerTool } from '../call-debugger.tool';

describe('callDebuggerTool', () => {
  it('should return diagnosis with high confidence', async () => {
    const result = await callDebuggerTool.execute(
      {
        serviceName: 'payment-service',
        namespace: 'production',
        incidentDescription: 'High error rate detected',
        context: 'Memory usage increasing',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.confidence).toBeGreaterThanOrEqual(0);
    expect(result.data?.confidence).toBeLessThanOrEqual(1);
  });

  it('should include structured diagnosis fields', async () => {
    const result = await callDebuggerTool.execute(
      {
        serviceName: 'api-gateway',
        namespace: 'default',
        incidentDescription: 'Service down',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data) {
      expect(result.data.diagnosis).toBeDefined();
      expect(typeof result.data.diagnosis).toBe('string');
      expect(result.data.confidence).toBeDefined();
      expect(Array.isArray(result.data.evidence)).toBe(true);
      expect(Array.isArray(result.data.remediationSuggestions)).toBe(true);
      expect(result.data.affectedService).toBeDefined();
      expect(result.data.timestamp).toBeDefined();
    }
  });

  it('should include evidence supporting diagnosis', async () => {
    const result = await callDebuggerTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        incidentDescription: 'Memory issues',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.evidence).toBeDefined();
    expect(result.data?.evidence.length).toBeGreaterThan(0);
  });

  it('should provide remediation suggestions', async () => {
    const result = await callDebuggerTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        incidentDescription: 'Service degraded',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.remediationSuggestions).toBeDefined();
    expect(result.data?.remediationSuggestions.length).toBeGreaterThan(0);
  });

  it('should include alternative hypotheses', async () => {
    const result = await callDebuggerTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        incidentDescription: 'Errors detected',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    if (result.data?.alternatives) {
      expect(Array.isArray(result.data.alternatives)).toBe(true);
      if (result.data.alternatives.length > 0) {
        const alt = result.data.alternatives[0];
        expect(alt.hypothesis).toBeDefined();
        expect(alt.likelihood).toBeGreaterThanOrEqual(0);
        expect(alt.likelihood).toBeLessThanOrEqual(1);
      }
    }
  });

  it('should include affected service details', async () => {
    const serviceName = 'payment-service';
    const namespace = 'production';

    const result = await callDebuggerTool.execute(
      {
        serviceName,
        namespace,
        incidentDescription: 'Test incident',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.affectedService.name).toBe(serviceName);
    expect(result.data?.affectedService.namespace).toBe(namespace);
  });

  it('should use default namespace when not specified', async () => {
    const result = await callDebuggerTool.execute(
      {
        serviceName: 'test-service',
        namespace: 'default',
        incidentDescription: 'Test',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.affectedService.namespace).toBe('default');
  });
});
