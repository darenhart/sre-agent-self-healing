import { z } from 'zod';

/**
 * Schema for alternative diagnosis hypotheses
 */
export const alternativeHypothesisSchema = z.object({
  hypothesis: z.string().describe('Alternative root cause hypothesis'),
  likelihood: z
    .number()
    .min(0)
    .max(1)
    .describe('Likelihood score (0-1) for this hypothesis'),
  reasoning: z.string().optional().describe('Brief explanation of this hypothesis'),
});

export type AlternativeHypothesis = z.infer<typeof alternativeHypothesisSchema>;

/**
 * Schema for agent diagnostic output
 * Used by Debugger agent to return structured diagnosis
 */
export const diagnosisSchema = z.object({
  diagnosis: z.string().min(1).describe('Clear description of the root cause'),

  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe('Confidence level in diagnosis (0-1)'),

  evidence: z
    .array(z.string())
    .min(1)
    .describe('List of evidence supporting the diagnosis'),

  remediationSuggestions: z
    .array(z.string())
    .min(1)
    .describe('Suggested remediation strategies (not executed)'),

  alternatives: z
    .array(alternativeHypothesisSchema)
    .optional()
    .describe('Alternative hypotheses if confidence is low'),

  affectedService: z
    .object({
      name: z.string(),
      namespace: z.string(),
    })
    .describe('Service that was diagnosed'),

  timestamp: z.string().datetime().describe('When the diagnosis was completed'),
});

export type Diagnosis = z.infer<typeof diagnosisSchema>;

/**
 * Response schema for diagnostic tools and Debugger agent
 */
export const diagnosisResponseSchema = z.object({
  success: z.boolean(),
  data: diagnosisSchema.optional(),
  error: z.string().optional(),
  code: z.string().optional(),
});

export type DiagnosisResponse = z.infer<typeof diagnosisResponseSchema>;
