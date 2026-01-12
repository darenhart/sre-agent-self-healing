import { z } from 'zod';

/**
 * Schema for incoming incident reports
 * Received via POST /api/incidents endpoint
 */
export const incidentReportSchema = z.object({
  serviceName: z.string().min(1).describe('Name of the affected service'),

  namespace: z
    .string()
    .default('default')
    .describe('Kubernetes namespace'),

  description: z
    .string()
    .min(1)
    .describe('Brief description of the incident'),

  severity: z
    .enum(['critical', 'high', 'medium', 'low'])
    .describe('Incident severity level'),

  context: z
    .string()
    .optional()
    .describe('Additional context from monitoring alerts'),

  timestamp: z
    .string()
    .datetime()
    .optional()
    .describe('When the incident was detected'),
});

export type IncidentReport = z.infer<typeof incidentReportSchema>;

/**
 * Schema for incident report with generated ID
 */
export const incidentWithIdSchema = incidentReportSchema.extend({
  id: z.string().describe('Unique incident identifier'),
  createdAt: z.string().datetime().describe('When the incident report was created'),
  status: z
    .enum(['pending', 'diagnosing', 'diagnosed', 'escalated', 'resolved'])
    .describe('Current incident status'),
});

export type IncidentWithId = z.infer<typeof incidentWithIdSchema>;

/**
 * Schema for generated incident report output
 * Created by generateReport tool
 */
export const generatedReportSchema = z.object({
  timestamp: z.string().datetime(),

  service: z
    .object({
      name: z.string(),
      namespace: z.string(),
    })
    .describe('Affected service'),

  diagnosis: z.string().describe('Root cause diagnosis'),

  confidence: z.number().min(0).max(1).describe('Confidence level'),

  evidence: z.array(z.string()).describe('Supporting evidence'),

  remediationPlan: z
    .array(z.string())
    .describe('Recommended remediation steps'),

  dryRun: z
    .boolean()
    .default(true)
    .describe('Whether this is a dry-run (observe-only mode)'),

  status: z
    .enum(['action_recommended', 'escalation_required', 'no_action_needed'])
    .describe('Recommended status after diagnosis'),

  escalationReason: z
    .string()
    .optional()
    .describe('Reason for escalation if status is escalation_required'),
});

export type GeneratedReport = z.infer<typeof generatedReportSchema>;

/**
 * Schema for escalation to human operators
 */
export const escalationSchema = z.object({
  reason: z
    .enum(['low_confidence', 'repeated_failures', 'unsafe_conditions', 'unknown_error'])
    .describe('Reason for escalation'),

  diagnosis: z
    .string()
    .optional()
    .describe('Partial diagnosis if available'),

  alternatives: z
    .array(z.string())
    .optional()
    .describe('Alternative hypotheses to investigate'),

  context: z.string().describe('Full context for human operator'),

  timestamp: z.string().datetime().describe('When escalation occurred'),

  service: z
    .object({
      name: z.string(),
      namespace: z.string(),
    })
    .describe('Affected service'),
});

export type Escalation = z.infer<typeof escalationSchema>;
