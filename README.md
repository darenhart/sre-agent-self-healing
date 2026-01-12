# Self-Healing SRE Agent

Production-grade self-healing SRE agent using TypeScript, NestJS, and the Vercel AI SDK. The agent automates debugging of production errors using a sub-agent architecture where a Lead Orchestrator coordinates specialized sub-agents.

## 🎯 MVP Scope (Current)

- **Autonomy Level**: Observe-only mode (diagnostics + reporting, no automated remediation)
- **State Management**: In-memory (no persistence to database)
- **MCP Integration**: Deferred to post-MVP (using hardcoded mock tools)
- **Sandbox Strategy**: Dry-run mode (agent generates healing plans but doesn't execute them)

This approach prioritizes **rapid iteration, safety, and validation** of core orchestration logic before adding complexity.

## 🏗️ Architecture

### Agent Hierarchy

```
┌──────────────────────────┐
│  Orchestrator Agent      │  ← Entry point, coordinates workflow
│  (Lead SRE)              │
└────────────┬─────────────┘
             │
             │ delegates to
             ▼
┌──────────────────────────┐
│  Debugger Agent          │  ← Specialist for root cause analysis
│  (Senior SRE Debugger)   │
└──────────────────────────┘
```

### Tool Categories

**Diagnostic Tools** (used by Debugger):
- `getServiceHealth` - K8s service health status
- `getRecentLogs` - Log retrieval with filtering
- `getMetrics` - Time-series metrics (error rate, latency, throughput)
- `analyzeErrorPattern` - Pattern matching on error messages
- `getDeploymentHistory` - Recent deployments and rollback candidates

**Orchestrator Tools** (used by Orchestrator):
- `callDebugger` - Invokes Debugger sub-agent
- `escalateToHuman` - Escalates to human operators
- `generateReport` - Creates structured incident reports

## 📦 Tech Stack

- **Framework**: NestJS 10
- **AI SDK**: Vercel AI SDK 4.x
- **LLM**: Anthropic Claude (Sonnet 4.5)
- **Validation**: Zod 3.x with strict schemas
- **Testing**: Jest
- **Language**: TypeScript (strict mode)

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm 10+
- Anthropic API key

### Installation

```bash
# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Edit .env and add your API key
# ANTHROPIC_API_KEY=your_key_here
```

### Running the Server

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The server will start on `http://localhost:3000`.

### Testing

```bash
# Run all tests
npm run test

# Run tests with coverage
npm run test:cov

# Run specific test suite
npm run test -- --testPathPattern=diagnostics
```

## 📡 API Usage

### Submit an Incident

**Endpoint**: `POST /api/incidents`

**Request Body**:
```json
{
  "serviceName": "payment-service",
  "namespace": "production",
  "description": "High error rate detected",
  "severity": "critical",
  "context": "Error rate spiked from 0.3% to 18.5% in last 15 minutes"
}
```

**Response**:
```json
{
  "timestamp": "2026-02-10T12:30:45Z",
  "service": {
    "name": "payment-service",
    "namespace": "production"
  },
  "diagnosis": "Memory leak in payment-service causing repeated OOMKills...",
  "confidence": 0.89,
  "evidence": [
    "OutOfMemoryError detected in logs (47 occurrences)",
    "Memory usage at 98% of limit (baseline: 65%)",
    "Pod restarted 5 times due to OOMKill"
  ],
  "remediationPlan": [
    "Rollback to v2.3.0 (stable version)",
    "Increase memory limit to 2Gi as temporary mitigation",
    "Profile memory usage to identify leak source"
  ],
  "dryRun": true,
  "status": "action_recommended"
}
```

### Example with curl

```bash
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "serviceName": "payment-service",
    "namespace": "production",
    "description": "High error rate and memory issues",
    "severity": "critical"
  }'
```

## 🧪 Sandbox Testing

The `/sandbox` directory provides a safe environment for testing agent diagnostic capabilities without executing real remediations.

```bash
# Run sandbox scenario tests
npm run sandbox:test
```

## 📊 Agent Behavior

### Debugger Agent Workflow

1. Calls `getServiceHealth` to check replica status, CPU, memory
2. Calls `getRecentLogs` to examine error messages
3. Uses `analyzeErrorPattern` to identify dominant errors
4. Calls `getMetrics` to quantify degradation
5. Calls `getDeploymentHistory` to correlate with recent changes
6. Synthesizes findings into structured diagnosis with confidence score

### Orchestrator Decision Logic

- **Confidence >= 0.7**: Action recommended (high confidence)
- **0.5 ≤ Confidence < 0.7**: Action recommended with human review
- **Confidence < 0.5**: Escalate to human immediately

### Audit Logging

All agent actions are logged to `logs/agent-actions.jsonl` in JSON Lines format:

```json
{"timestamp":"2026-02-10T12:30:45Z","agent":"orchestrator","incident":{"service":"payment-service","namespace":"production","severity":"critical"},"step":1,"toolCalls":[{"name":"callDebugger","params":{...}}]}
```

## 🔒 Security

- ✅ All API keys loaded from environment variables (never hardcoded)
- ✅ Zod schema validation on all external data
- ✅ Strict TypeScript mode (`noImplicitAny`, `strictNullChecks`)
- ✅ Principle of least privilege for tool access per agent
- ✅ Observe-only mode (no destructive actions in MVP)
- ✅ Audit logging of all agent actions

## 📁 Project Structure

```
sre-agent-self-healing/
├── src/
│   ├── agents/
│   │   ├── orchestrator/       # Orchestrator agent
│   │   └── debugger/           # Debugger agent
│   ├── tools/
│   │   ├── diagnostics/        # Diagnostic tools
│   │   └── orchestrator/       # Orchestrator tools
│   ├── schemas/                # Zod validation schemas
│   ├── pipes/                  # NestJS pipes (validation)
│   ├── config/                 # Environment config
│   └── main.ts                 # Bootstrap
├── sandbox/                    # Test scenarios
├── logs/                       # Agent audit logs
├── .claude/                    # Claude Code configuration
├── test/                       # E2E tests
└── README.md
```

## 🛠️ Development

### Adding a New Diagnostic Tool

1. Create tool file in `src/tools/diagnostics/<tool-name>.tool.ts`
2. Define Zod schema for parameters
3. Implement `execute` function with try-catch
4. Add mock implementation for MVP
5. Export from `src/tools/diagnostics/index.ts`
6. Add to `diagnosticTools` object
7. Write unit tests in `__tests__/` directory

### Testing an Agent

1. Start server: `npm run start:dev`
2. Submit incident via API or curl
3. Check `logs/agent-actions.jsonl` for execution trace
4. Review generated report and confidence score

## 🚦 Roadmap

### Post-MVP: Phase 1 (MCP Integration)
- Replace mock tools with Kubernetes MCP server
- Add NestJS/Anthropic docs MCP servers
- Test with live cluster data

### Post-MVP: Phase 2 (Semi-Autonomous)
- Implement Fixer agent with safe remediations
- Add human approval workflow
- Test automated pod restarts and scaling

### Post-MVP: Phase 3 (Observability)
- Integrate Datadog/Prometheus MCP server
- Implement Validator agent for post-fix verification
- Track success rate of autonomous fixes

### Post-MVP: Phase 4 (Learning)
- Implement Documenter agent
- Build knowledge base of failure patterns
- Generate automated post-mortems

### Post-MVP: Phase 5 (Production Ready)
- Add PostgreSQL persistence
- Multi-instance orchestrator with job queue
- Advanced circuit breakers and safety mechanisms

## 📝 License

MIT

## 🤝 Contributing

This is a demonstration project implementing the architecture described in the planning document. For production use, additional hardening, testing, and security review are recommended.

---

**Built with Vercel AI SDK and Anthropic Claude** 🚀
