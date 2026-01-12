import { tool } from 'ai';
import { z } from 'zod';
import { deploymentHistoryResponseSchema, type DeploymentHistoryResponse } from '../../schemas';

/**
 * Tool for retrieving deployment history
 * MVP: Returns mock deployment data
 * Post-MVP: Will integrate with K8s MCP server or CI/CD platform
 */
export const getDeploymentHistoryTool = tool({
  description:
    'Retrieves recent deployment history including versions, timestamps, and rollback candidates. Use when correlating failures with recent changes.',
  parameters: z.object({
    serviceName: z.string().describe('The name of the Kubernetes service'),
    namespace: z.string().default('default').describe('Kubernetes namespace'),
    limit: z
      .number()
      .int()
      .min(1)
      .max(20)
      .default(5)
      .describe('Number of recent deployments to retrieve'),
  }),
  execute: async ({ serviceName, namespace, limit }): Promise<DeploymentHistoryResponse> => {
    try {
      // MVP: Return mock deployment history
      // Post-MVP: Replace with K8s MCP server or CI/CD platform integration
      // Example: const history = await k8sClient.getDeploymentHistory(serviceName, namespace, limit);

      const now = new Date();

      const mockDeployments = [
        {
          version: 'v2.3.1',
          timestamp: new Date(now.getTime() - 90 * 60 * 1000).toISOString(), // 90 min ago
          status: 'failed' as const,
          rollbackCandidate: false,
          changeDescription: 'Upgraded memory caching library to v5.0',
        },
        {
          version: 'v2.3.0',
          timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
          status: 'stable' as const,
          rollbackCandidate: true,
          changeDescription: 'Performance improvements to API endpoints',
        },
        {
          version: 'v2.2.9',
          timestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
          status: 'stable' as const,
          rollbackCandidate: true,
          changeDescription: 'Bug fixes for payment processing',
        },
        {
          version: 'v2.2.8',
          timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
          status: 'deployed' as const,
          rollbackCandidate: false,
          changeDescription: 'Database schema migration',
        },
        {
          version: 'v2.2.7',
          timestamp: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
          status: 'stable' as const,
          rollbackCandidate: true,
          changeDescription: 'Security updates',
        },
      ];

      return {
        success: true,
        data: {
          deployments: mockDeployments.slice(0, limit),
          currentVersion: 'v2.3.1',
        },
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Unknown error retrieving deployment history',
        code: 'GET_DEPLOYMENT_HISTORY_FAILED',
      };
    }
  },
});
