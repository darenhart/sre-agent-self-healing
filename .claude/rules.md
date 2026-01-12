# Self-Healing SRE Agent - Claude Code Rules

## Project Context
This is a TypeScript/NestJS project building an AI-powered self-healing SRE agent using the Vercel AI SDK and Anthropic Claude models. The agent uses a sub-agent architecture (Orchestrator + Debugger) to diagnose production issues.

## Code Style Rules

### TypeScript Standards
- ALWAYS use strict TypeScript mode (no `any` types, prefer `unknown`)
- ALL tool definitions MUST use Zod schemas with `strict: true`
- Use explicit return types for all functions
- Prefer type inference for variables when obvious

### NestJS Patterns
- Use dependency injection for all services (no direct imports)
- One module per agent/tool category
- Controllers ONLY for HTTP endpoints (no business logic)
- Services contain all business logic and agent orchestration

### Tool Development Rules
- **File naming**: `<tool-name>.tool.ts` in `tools/<category>/`
- **Exports**: Use named exports: `export const myTool = tool({...})`
- **Descriptions**: Must be clear and actionable (see existing tools for examples)
- **Error handling**: ALL `execute` functions MUST use try-catch and return structured errors
- **Testing**: Every tool MUST have unit tests in `__tests__/` directory

### Agent Development Rules
- Orchestrator is the ONLY entry point for user requests
- Sub-agents are encapsulated as tools (use `callDebugger` pattern)
- State flows via message history (no shared global state)
- ALL agent prompts MUST specify observe-only mode (MVP constraint)

## Documentation Rules
- Use JSDoc comments for public APIs only (no comments for self-documenting code)
- Update `sandbox/README.md` when adding new scenarios
- NO separate documentation files unless explicitly requested

## Testing Rules
- Run unit tests before committing: `npm run test`
- Run sandbox tests for agent changes: `npm run sandbox:test`
- Target >80% code coverage
- Mock external dependencies (K8s API, metrics) in tests

## Security Rules
- NEVER commit API keys (use `.env` with Zod validation)
- Validate ALL external data with Zod schemas
- Log all agent actions to `logs/agent-actions.jsonl`
- Use principle of least privilege for tool access per agent

## When to Ask vs. Proceed
**Ask the user when**:
- Adding new agents or major architectural changes
- Changing MVP scope (e.g., moving from observe-only to semi-autonomous)
- Adding external dependencies or MCP servers

**Proceed without asking when**:
- Implementing planned tools from architecture doc
- Writing unit tests
- Fixing bugs or type errors
- Refactoring within established patterns

## Token Optimization
- Use parallel tool calls when possible (multiple `Read`, `Grep`, `Glob` in one message)
- Prefer `Grep` over reading entire files for searches
- Use `Glob` to find files before reading them
- Launch Explore agents for multi-step research (don't do it manually)

## Git Workflow
- Commit after completing each tool or agent implementation
- Use descriptive commit messages: "feat: implement get-service-health tool"
- Follow conventional commits format: `feat:`, `fix:`, `test:`, `refactor:`
