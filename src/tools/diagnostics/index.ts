/**
 * Diagnostic tools for the Debugger agent
 * These tools are read-only and gather evidence for root cause analysis
 */

export { getServiceHealthTool } from './get-service-health.tool';
export { getRecentLogsTool } from './get-recent-logs.tool';
export { getMetricsTool } from './get-metrics.tool';
export { analyzeErrorPatternTool } from './analyze-error-pattern.tool';
export { getDeploymentHistoryTool } from './get-deployment-history.tool';

import { getServiceHealthTool } from './get-service-health.tool';
import { getRecentLogsTool } from './get-recent-logs.tool';
import { getMetricsTool } from './get-metrics.tool';
import { analyzeErrorPatternTool } from './analyze-error-pattern.tool';
import { getDeploymentHistoryTool } from './get-deployment-history.tool';

/**
 * Diagnostic toolkit - all tools available to the Debugger agent
 */
export const diagnosticTools = {
  getServiceHealth: getServiceHealthTool,
  getRecentLogs: getRecentLogsTool,
  getMetrics: getMetricsTool,
  analyzeErrorPattern: analyzeErrorPatternTool,
  getDeploymentHistory: getDeploymentHistoryTool,
};
