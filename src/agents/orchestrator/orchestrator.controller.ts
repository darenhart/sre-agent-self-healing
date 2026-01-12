import { Controller, Post, Body, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';
import { incidentReportSchema, type IncidentReport, type GeneratedReport } from '../../schemas';
import { ZodValidationPipe } from '../../pipes/zod-validation.pipe';

/**
 * Orchestrator Controller
 * REST API for incident ingestion
 */
@Controller('incidents')
export class OrchestratorController {
  private readonly logger = new Logger(OrchestratorController.name);

  constructor(private readonly orchestratorService: OrchestratorService) {}

  /**
   * POST /api/incidents
   * Submit a new incident for diagnosis
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async createIncident(
    @Body(new ZodValidationPipe(incidentReportSchema)) incident: IncidentReport,
  ): Promise<GeneratedReport> {
    this.logger.log(
      `Received incident for ${incident.serviceName} (severity: ${incident.severity})`,
    );

    try {
      const report = await this.orchestratorService.handleIncident(incident);

      this.logger.log(
        `Incident processed: ${report.status} (confidence: ${(report.confidence * 100).toFixed(1)}%)`,
      );

      return report;
    } catch (error) {
      this.logger.error(`Failed to process incident: ${error}`);
      throw error;
    }
  }
}
