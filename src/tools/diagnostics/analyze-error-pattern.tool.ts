import { tool } from 'ai';
import { z } from 'zod';
import { errorPatternAnalysisSchema, type ErrorPatternAnalysis } from '../../schemas';

/**
 * Tool for analyzing error patterns in logs
 * MVP: Simple pattern matching
 * Post-MVP: Could enhance with LLM-based pattern detection
 */
export const analyzeErrorPatternTool = tool({
  description:
    'Performs pattern matching and frequency analysis on error messages. Identifies most common errors and their occurrence rates. Use after fetching logs to find root cause patterns.',
  parameters: z.object({
    logs: z
      .array(z.string())
      .min(1)
      .describe('Array of log messages to analyze'),
  }),
  execute: async ({ logs }): Promise<ErrorPatternAnalysis> => {
    try {
      // MVP: Simple pattern matching using regex
      // Post-MVP: Could enhance with LLM-based semantic pattern detection

      // Common error patterns to match
      const patterns = [
        { regex: /OutOfMemoryError|OOMKilled|heap\s+space/i, name: 'OutOfMemoryError' },
        { regex: /Connection\s+(timeout|refused|reset)/i, name: 'Connection timeout' },
        { regex: /NullPointerException|null\s+reference/i, name: 'Null reference error' },
        { regex: /StackOverflow|stack\s+overflow/i, name: 'Stack overflow' },
        { regex: /Database\s+(deadlock|timeout|connection)/i, name: 'Database error' },
        { regex: /Timeout|timed\s+out/i, name: 'Timeout error' },
        { regex: /Authentication|Unauthorized|403|401/i, name: 'Authentication error' },
      ];

      const patternCounts = new Map<string, { count: number; examples: string[] }>();

      // Count pattern occurrences
      for (const log of logs) {
        for (const pattern of patterns) {
          if (pattern.regex.test(log)) {
            const existing = patternCounts.get(pattern.name) || { count: 0, examples: [] };
            existing.count++;
            if (existing.examples.length < 3) {
              existing.examples.push(log.substring(0, 100)); // Truncate long messages
            }
            patternCounts.set(pattern.name, existing);
          }
        }
      }

      // Convert to sorted array
      const sortedPatterns = Array.from(patternCounts.entries())
        .map(([pattern, data]) => ({
          pattern,
          count: data.count,
          percentage: (data.count / logs.length) * 100,
          examples: data.examples,
        }))
        .sort((a, b) => b.count - a.count);

      // Generate recommendation based on dominant pattern
      let recommendation = 'No clear error pattern detected';
      if (sortedPatterns.length > 0) {
        const dominant = sortedPatterns[0];
        if (dominant.percentage > 50) {
          recommendation = `${dominant.pattern} is dominant (${dominant.percentage.toFixed(1)}%) - investigate memory/resource issues`;
        } else {
          recommendation = `Multiple error types detected: ${sortedPatterns
            .slice(0, 3)
            .map((p) => p.pattern)
            .join(', ')}`;
        }
      }

      return {
        success: true,
        data: {
          patterns: sortedPatterns,
          recommendation,
          totalAnalyzed: logs.length,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error analyzing error patterns',
        code: 'ANALYZE_ERROR_PATTERN_FAILED',
      };
    }
  },
});
