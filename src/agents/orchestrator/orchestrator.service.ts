import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { anthropic } from '@ai-sdk/anthropic';
import { generateText } from 'ai';
import { DebuggerService } from '../debugger/debugger.service';
import { orchestratorTools } from '../../tools/orchestrator';
import { type IncidentReport, type GeneratedReport } from '../../schemas';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Orchestrator Agent Service
 * High-level coordinator for incident diagnosis and response
 */
@Injectable()
export class OrchestratorService {
  private readonly logger = new Logger(OrchestratorService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly debuggerService: DebuggerService,
  ) {}

  /**
   * System prompt for the Orchestrator agent
   */
  private getSystemPrompt(): string {
    return `You are a Lead SRE Orchestrator responsible for coordinating production incident response.

Your role:
- Receive incident reports and analyze their severity
- Break down complex debugging tasks into steps
- Route diagnostic tasks to the Debugger sub-agent
- Synthesize findings into actionable recommendations
- Decide when to escalate to human operators
- Generate comprehensive incident reports

Available tools:
- callDebugger: Invokes Debugger sub-agent for deep diagnostics
- escalateToHuman: Escalates to human operators (use when confidence < 0.6 or unsafe conditions)
- generateReport: Creates structured incident report

Workflow for each incident:
1. Analyze the incident type and severity
2. Call callDebugger to perform deep diagnostics
3. Review the Debugger's diagnosis and confidence level
4. If confidence >= 0.6: call generateReport with findings
5. If confidence < 0.6: call escalateToHuman with alternatives
6. Return final assessment

Decision criteria:
- Confidence >= 0.7: High confidence, action recommended
- 0.5 <= Confidence < 0.7: Medium confidence, human review recommended
- Confidence < 0.5: Low confidence, escalate immediately

Remember:
- You are in OBSERVE-ONLY mode: diagnose and report, never execute fixes
- Always call the Debugger first to gather evidence
- Preserve full context between steps
- Be decisive but cautious - escalate when uncertain`;
  }

  /**
   * Handle an incident report
   * @param incident Incident details
   * @returns Generated incident report
   */
  async handleIncident(incident: IncidentReport): Promise<GeneratedReport> {
    this.logger.log(
      `Handling incident for ${incident.serviceName} (severity: ${incident.severity})`,
    );

    const startTime = Date.now();

    try {
      const model = anthropic(
        this.configService.get<string>('AGENT_DEFAULT_MODEL') || 'claude-sonnet-4-5',
      );

      const userMessage = `New production incident requires your attention:

**Service**: ${incident.serviceName}
**Namespace**: ${incident.namespace}
**Severity**: ${incident.severity}
**Description**: ${incident.description}
${incident.context ? `**Alert Context**: ${incident.context}` : ''}

Please coordinate the incident response by:
1. Calling the Debugger to diagnose the root cause
2. Deciding whether to escalate based on confidence level
3. Generating a comprehensive incident report

Proceed with your analysis.`;

      // Create a wrapper for the debugger that can be called as a tool
      const debuggerTool = {
        description: orchestratorTools.callDebugger.description,
        parameters: orchestratorTools.callDebugger.parameters,
        execute: async (params: any) => {
          // Call actual debugger service instead of mock
          const diagnosis = await this.debuggerService.diagnose(
            params.serviceName,
            params.namespace,
            params.incidentDescription,
            params.context,
          );
          return { success: true, data: diagnosis };
        },
      };

      const result = await generateText({
        model,
        system: this.getSystemPrompt(),
        messages: [{ role: 'user', content: userMessage }],
        tools: {
          callDebugger: debuggerTool,
          escalateToHuman: orchestratorTools.escalateToHuman,
          generateReport: orchestratorTools.generateReport,
        },
        maxSteps: parseInt(this.configService.get<string>('AGENT_MAX_STEPS') || '10', 10),
        temperature: 0.2, // Slightly higher than Debugger for coordination decisions
        onStepFinish: (step) => {
          // Log agent actions for audit trail
          this.logAgentStep(step, incident);
        },
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `Incident handled in ${duration}ms with ${result.steps.length} steps, ${result.usage.totalTokens} tokens`,
      );

      // Extract generated report from tool calls
      const reportToolCall = result.steps
        .flatMap((step) => step.toolCalls || [])
        .find((tc) => tc.toolName === 'generateReport');

      if (reportToolCall) {
        const reportResult = result.steps
          .flatMap((step) => step.toolResults || [])
          .find((tr) => tr.toolCallId === reportToolCall.toolCallId);

        if (reportResult && reportResult.type === 'tool-result') {
          return (reportResult.result as any).data as GeneratedReport;
        }
      }

      // Fallback if report not found in tool calls
      this.logger.warn('No report generated by tools, creating fallback report');
      return {
        timestamp: new Date().toISOString(),
        service: {
          name: incident.serviceName,
          namespace: incident.namespace,
        },
        diagnosis: result.text,
        confidence: 0.5,
        evidence: ['Agent completed analysis'],
        remediationPlan: ['Refer to agent output for recommendations'],
        dryRun: true,
        status: 'escalation_required',
        escalationReason: 'Report not generated through standard workflow',
      };
    } catch (error) {
      this.logger.error(`Failed to handle incident: ${error}`);
      throw new Error(
        `Failed to handle incident: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Log agent step to audit trail
   */
  private logAgentStep(step: any, incident: IncidentReport): void {
    const auditLogPath =
      this.configService.get<string>('AUDIT_LOG_PATH') || 'logs/agent-actions.jsonl';

    // Ensure logs directory exists
    const dir = path.dirname(auditLogPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const auditEntry = {
      timestamp: new Date().toISOString(),
      agent: 'orchestrator',
      incident: {
        service: incident.serviceName,
        namespace: incident.namespace,
        severity: incident.severity,
      },
      step: step.stepIndex,
      toolCalls: step.toolCalls?.map((tc: any) => ({
        name: tc.toolName,
        params: tc.args,
      })),
      toolResults: step.toolResults?.map((tr: any) => ({
        toolName: tr.toolName,
        success: !tr.isError,
        error: tr.isError ? tr.content : null,
      })),
    };

    try {
      fs.appendFileSync(auditLogPath, JSON.stringify(auditEntry) + '\n');
    } catch (error) {
      this.logger.error(`Failed to write audit log: ${error}`);
    }
  }
}
