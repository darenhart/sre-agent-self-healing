import { tool } from 'ai';
import { z } from 'zod';
import { generatedReportSchema, type GeneratedReport } from '../../schemas';

/**
 * Tool for generating structured incident reports
 * MVP: Returns structured report object
 * Post-MVP: Could write to incident management system or database
 */
export const generateReportTool = tool({
  description:
    'Generates a structured incident report with diagnosis, evidence, remediation plan, and confidence level. Use after Debugger completes analysis.',
  parameters: z.object({
    serviceName: z.string().describe('Name of the affected service'),
    namespace: z.string().default('default').describe('Kubernetes namespace'),
    diagnosis: z.string().describe('Root cause diagnosis'),
    confidence: z
      .number()
      .min(0)
      .max(1)
      .describe('Confidence level in diagnosis'),
    evidence: z.array(z.string()).describe('Supporting evidence'),
    remediationPlan: z.array(z.string()).describe('Recommended remediation steps'),
    dryRun: z
      .boolean()
      .default(true)
      .describe('Whether this is a dry-run (observe-only mode)'),
  }),
  execute: async ({
    serviceName,
    namespace,
    diagnosis,
    confidence,
    evidence,
    remediationPlan,
    dryRun,
  }): Promise<{ success: boolean; data?: GeneratedReport; error?: string; code?: string }> => {
    try {
      // Determine status based on confidence
      let status: 'action_recommended' | 'escalation_required' | 'no_action_needed';
      let escalationReason: string | undefined;

      if (confidence >= 0.7) {
        status = 'action_recommended';
      } else if (confidence >= 0.5) {
        status = 'action_recommended';
        escalationReason = 'Medium confidence - human review recommended';
      } else {
        status = 'escalation_required';
        escalationReason = `Low confidence (${(confidence * 100).toFixed(1)}%) - human diagnosis required`;
      }

      const report: GeneratedReport = {
        timestamp: new Date().toISOString(),
        service: {
          name: serviceName,
          namespace,
        },
        diagnosis,
        confidence,
        evidence,
        remediationPlan,
        dryRun,
        status,
        escalationReason,
      };

      // MVP: Just return the report
      // Post-MVP: Write to incident management system or database
      // Example: await incidentDB.createReport(report);

      return {
        success: true,
        data: report,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error generating report',
        code: 'GENERATE_REPORT_FAILED',
      };
    }
  },
});
