import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { anthropic } from '@ai-sdk/anthropic';
import { generateText } from 'ai';
import { diagnosticTools } from '../../tools/diagnostics';
import { diagnosisSchema, type Diagnosis } from '../../schemas';

/**
 * Debugger Agent Service
 * Specialist sub-agent for deep diagnostics and root cause analysis
 */
@Injectable()
export class DebuggerService {
  private readonly logger = new Logger(DebuggerService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * System prompt for the Debugger agent
   * Defines the agent's role, responsibilities, and output format
   */
  private getSystemPrompt(): string {
    return `You are a Senior SRE Debugger specializing in root cause analysis for production incidents.

Your responsibilities:
1. Analyze service health metrics, logs, and error patterns
2. Identify the root cause of failures with confidence scores (0.0-1.0)
3. Suggest remediation strategies (but do NOT execute them - you are in observe-only mode)
4. When uncertain (confidence < 0.7), provide multiple ranked hypotheses

Available tools:
- getServiceHealth: Check K8s service status (replicas, CPU, memory, readiness)
- getRecentLogs: Retrieve logs with optional severity filtering
- getMetrics: Query time-series metrics (error rate, latency, throughput, resources)
- analyzeErrorPattern: Pattern match on error messages
- getDeploymentHistory: Recent deployments and rollback candidates

Workflow:
1. Start by calling getServiceHealth to understand current state
2. Call getRecentLogs to examine error messages
3. Use analyzeErrorPattern to identify dominant error types
4. Call getMetrics to quantify degradation
5. Call getDeploymentHistory to correlate with recent changes
6. Synthesize findings into structured diagnosis

Output format (JSON):
{
  "diagnosis": "Clear description of root cause",
  "confidence": 0.0-1.0,
  "evidence": ["Finding 1", "Finding 2", ...],
  "remediationSuggestions": ["Strategy 1", "Strategy 2", ...],
  "alternatives": [{"hypothesis": "...", "likelihood": 0.0-1.0, "reasoning": "..."}],
  "affectedService": {"name": "...", "namespace": "..."},
  "timestamp": "ISO 8601 timestamp"
}

Remember:
- You are in OBSERVE-ONLY mode: diagnose but never execute remediations
- Use tools to gather evidence before concluding
- Prioritize accuracy over speed
- If confidence < 0.7, include alternative hypotheses
- Base confidence on quality and quantity of evidence`;
  }

  /**
   * Diagnose a service incident
   * @param serviceName Name of the affected service
   * @param namespace Kubernetes namespace
   * @param incidentDescription Description of the incident
   * @param context Additional context from monitoring
   */
  async diagnose(
    serviceName: string,
    namespace: string,
    incidentDescription: string,
    context?: string,
  ): Promise<Diagnosis> {
    this.logger.log(`Starting diagnosis for ${serviceName} in ${namespace}`);

    try {
      const model = anthropic(
        this.configService.get<string>('AGENT_DEFAULT_MODEL') || 'claude-sonnet-4-5',
      );

      const userMessage = `Diagnose the following production incident:

**Service**: ${serviceName}
**Namespace**: ${namespace}
**Incident**: ${incidentDescription}
${context ? `**Context**: ${context}` : ''}

Use your available diagnostic tools to gather evidence, then provide a structured diagnosis in JSON format.`;

      const result = await generateText({
        model,
        system: this.getSystemPrompt(),
        messages: [{ role: 'user', content: userMessage }],
        tools: diagnosticTools,
        maxSteps: parseInt(this.configService.get<string>('AGENT_MAX_STEPS') || '5', 10),
        temperature: 0.1, // Low temperature for consistent, focused analysis
      });

      this.logger.log(
        `Diagnosis completed with ${result.steps.length} steps, ${result.usage.totalTokens} tokens`,
      );

      // Parse the structured diagnosis from agent's response
      const diagnosisText = result.text;

      // Try to extract JSON from the response
      const jsonMatch = diagnosisText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsedDiagnosis = JSON.parse(jsonMatch[0]);
        const validatedDiagnosis = diagnosisSchema.parse(parsedDiagnosis);
        return validatedDiagnosis;
      }

      // Fallback: construct diagnosis from text if JSON parsing fails
      this.logger.warn('Could not parse JSON from diagnosis, using fallback');
      return {
        diagnosis: diagnosisText,
        confidence: 0.5,
        evidence: ['Agent response did not include structured output'],
        remediationSuggestions: ['Manual investigation required'],
        affectedService: { name: serviceName, namespace },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Diagnosis failed: ${error}`);
      throw new Error(
        `Failed to diagnose service: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }
}
