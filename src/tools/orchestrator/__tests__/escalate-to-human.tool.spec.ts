import { escalateToHumanTool } from '../escalate-to-human.tool';

describe('escalateToHumanTool', () => {
  // Suppress console.log during tests
  let consoleLogSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  it('should successfully escalate with all details', async () => {
    const result = await escalateToHumanTool.execute(
      {
        reason: 'low_confidence',
        diagnosis: 'Possible memory leak',
        alternatives: ['Traffic spike', 'External dependency issue'],
        context: 'High error rate detected, confidence: 0.45',
        serviceName: 'payment-service',
        namespace: 'production',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.escalated).toBe(true);
    expect(result.data?.ticketId).toBeDefined();
    expect(result.data?.ticketId).toMatch(/^ESC-/);
  });

  it('should handle escalation for repeated failures', async () => {
    const result = await escalateToHumanTool.execute(
      {
        reason: 'repeated_failures',
        context: 'Multiple diagnostic tools failed',
        serviceName: 'api-gateway',
        namespace: 'default',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.escalated).toBe(true);
  });

  it('should handle escalation for unsafe conditions', async () => {
    const result = await escalateToHumanTool.execute(
      {
        reason: 'unsafe_conditions',
        diagnosis: 'Database corruption detected',
        context: 'Destructive action required - needs human approval',
        serviceName: 'database-service',
        namespace: 'production',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.timestamp).toBeDefined();
  });

  it('should handle escalation for unknown errors', async () => {
    const result = await escalateToHumanTool.execute(
      {
        reason: 'unknown_error',
        context: 'Unrecognized error pattern in logs',
        serviceName: 'worker-service',
        namespace: 'default',
      },
      {} as any,
    );

    expect(result.success).toBe(true);
    expect(result.data?.message).toContain('escalated to human operators');
  });

  it('should log escalation details to console', async () => {
    await escalateToHumanTool.execute(
      {
        reason: 'low_confidence',
        context: 'Test escalation',
        serviceName: 'test-service',
        namespace: 'default',
      },
      {} as any,
    );

    expect(consoleLogSpy).toHaveBeenCalledWith('=== ESCALATION TO HUMAN ===');
    expect(consoleLogSpy).toHaveBeenCalledWith('===========================');
  });
});
