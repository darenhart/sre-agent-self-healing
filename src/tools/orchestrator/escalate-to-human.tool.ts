import { tool } from 'ai';
import { z } from 'zod';

/**
 * Tool for escalating incidents to human operators
 * MVP: Logs to console and returns acknowledgment
 * Post-MVP: Will integrate with PagerDuty, Slack MCP server, or ticketing system
 */
export const escalateToHumanTool = tool({
  description:
    'Escalates the incident to human operators when agent cannot diagnose with confidence or encounters unsafe conditions. Includes full context and alternative hypotheses.',
  parameters: z.object({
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
    serviceName: z.string().describe('Name of the affected service'),
    namespace: z.string().default('default').describe('Kubernetes namespace'),
  }),
  execute: async ({ reason, diagnosis, alternatives, context, serviceName, namespace }) => {
    try {
      // MVP: Log escalation details to console and audit log
      // Post-MVP: Integrate with PagerDuty, Slack, or ticketing system MCP server
      // Example: const ticketClient = await getMCPClient('pagerduty');
      // const incident = await ticketClient.createIncident({ ... });

      const escalation = {
        reason,
        diagnosis: diagnosis || 'No diagnosis available',
        alternatives: alternatives || [],
        context,
        timestamp: new Date().toISOString(),
        service: {
          name: serviceName,
          namespace,
        },
      };

      // Log to console for MVP
      console.log('=== ESCALATION TO HUMAN ===');
      console.log(JSON.stringify(escalation, null, 2));
      console.log('===========================');

      // In production, this would create a ticket/alert
      const mockTicketId = `ESC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      return {
        success: true,
        data: {
          escalated: true,
          ticketId: mockTicketId,
          timestamp: escalation.timestamp,
          message: `Incident escalated to human operators. Ticket: ${mockTicketId}`,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error during escalation',
        code: 'ESCALATE_TO_HUMAN_FAILED',
      };
    }
  },
});
