import { analyzeErrorPatternTool } from '../analyze-error-pattern.tool';

describe('analyzeErrorPatternTool', () => {
  it('should successfully analyze error patterns', async () => {
    const logs = [
      'OutOfMemoryError: heap space exhausted',
      'OutOfMemoryError: GC overhead limit',
      'Connection timeout to database',
    ];

    const result = await analyzeErrorPatternTool.execute({ logs }, {} as any);

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data?.patterns)).toBe(true);
    expect(result.data?.recommendation).toBeDefined();
    expect(result.data?.totalAnalyzed).toBe(logs.length);
  });

  it('should identify OutOfMemoryError patterns', async () => {
    const logs = [
      'OutOfMemoryError: heap space',
      'OutOfMemoryError: heap space',
      'Connection timeout',
    ];

    const result = await analyzeErrorPatternTool.execute({ logs }, {} as any);

    expect(result.success).toBe(true);
    if (result.data?.patterns) {
      const oomPattern = result.data.patterns.find((p) =>
        p.pattern.includes('OutOfMemoryError'),
      );
      expect(oomPattern).toBeDefined();
      expect(oomPattern?.count).toBe(2);
    }
  });

  it('should calculate percentages correctly', async () => {
    const logs = [
      'OutOfMemoryError: heap space',
      'OutOfMemoryError: heap space',
      'OutOfMemoryError: heap space',
      'Connection timeout',
    ];

    const result = await analyzeErrorPatternTool.execute({ logs }, {} as any);

    expect(result.success).toBe(true);
    if (result.data?.patterns) {
      const oomPattern = result.data.patterns.find((p) =>
        p.pattern.includes('OutOfMemoryError'),
      );
      expect(oomPattern?.percentage).toBe(75); // 3 out of 4
    }
  });

  it('should provide recommendation for dominant pattern', async () => {
    const logs = [
      'OutOfMemoryError: heap space',
      'OutOfMemoryError: heap space',
      'OutOfMemoryError: heap space',
    ];

    const result = await analyzeErrorPatternTool.execute({ logs }, {} as any);

    expect(result.success).toBe(true);
    expect(result.data?.recommendation).toContain('OutOfMemoryError');
    expect(result.data?.recommendation).toContain('100.0%');
  });

  it('should sort patterns by frequency', async () => {
    const logs = [
      'Connection timeout',
      'OutOfMemoryError',
      'Connection timeout',
      'Connection timeout',
      'OutOfMemoryError',
    ];

    const result = await analyzeErrorPatternTool.execute({ logs }, {} as any);

    expect(result.success).toBe(true);
    if (result.data?.patterns && result.data.patterns.length >= 2) {
      // Connection timeout should be first (3 occurrences)
      expect(result.data.patterns[0].count).toBeGreaterThanOrEqual(
        result.data.patterns[1].count,
      );
    }
  });
});
