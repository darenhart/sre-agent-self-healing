import { z } from 'zod';

/**
 * Environment variable schema with strict validation
 * All configuration is validated at startup
 */
export const envSchema = z.object({
  // Anthropic API Configuration
  ANTHROPIC_API_KEY: z
    .string()
    .min(1, 'ANTHROPIC_API_KEY is required')
    .describe('Anthropic API key for Claude models'),

  // Environment
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development')
    .describe('Application environment'),

  // Server Configuration
  PORT: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().min(1).max(65535))
    .default('3000')
    .describe('HTTP server port'),

  // Agent Configuration
  AGENT_MAX_STEPS: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().min(1).max(50))
    .default('10')
    .describe('Maximum agentic steps per incident'),

  AGENT_MAX_DURATION: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().min(30).max(600))
    .default('180')
    .describe('Maximum duration in seconds per incident'),

  AGENT_DEFAULT_MODEL: z
    .enum(['claude-sonnet-4-5', 'claude-opus-4-6', 'claude-haiku-4-5'])
    .default('claude-sonnet-4-5')
    .describe('Default Claude model to use'),

  // Logging
  LOG_LEVEL: z
    .enum(['error', 'warn', 'info', 'debug'])
    .default('info')
    .describe('Application log level'),

  AUDIT_LOG_PATH: z
    .string()
    .default('logs/agent-actions.jsonl')
    .describe('Path to agent audit log file'),
});

export type EnvConfig = z.infer<typeof envSchema>;

/**
 * Validates and parses environment variables
 * Throws an error if validation fails
 */
export function validateEnv(): EnvConfig {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
      throw new Error(
        `Environment variable validation failed:\n${issues.join('\n')}\n\nPlease check your .env file against .env.example`,
      );
    }
    throw error;
  }
}
