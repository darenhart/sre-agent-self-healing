/**
 * Orchestrator tools for the Orchestrator agent
 * These tools coordinate sub-agents, escalation, and reporting
 */

export { callDebuggerTool } from './call-debugger.tool';
export { escalateToHumanTool } from './escalate-to-human.tool';
export { generateReportTool } from './generate-report.tool';

import { callDebuggerTool } from './call-debugger.tool';
import { escalateToHumanTool } from './escalate-to-human.tool';
import { generateReportTool } from './generate-report.tool';

/**
 * Orchestrator toolkit - all tools available to the Orchestrator agent
 */
export const orchestratorTools = {
  callDebugger: callDebuggerTool,
  escalateToHuman: escalateToHumanTool,
  generateReport: generateReportTool,
};
