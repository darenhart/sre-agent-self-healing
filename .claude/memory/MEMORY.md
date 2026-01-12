# SRE Agent Project Memory

## Project Structure
- **Agents**: Orchestrator (coordinator) + Debugger (diagnostician) in src/agents/
- **Tools**: Diagnostic tools in src/tools/diagnostics/, orchestrator tools in src/tools/orchestrator/
- **Sandbox**: Test scenarios in sandbox/scenarios/ with mock data and validation
- **Stack**: TypeScript + NestJS + Vercel AI SDK + Anthropic Claude

## Common Patterns

### Tool Implementation Pattern
1. Create tool file in src/tools/<category>/<name>.tool.ts
2. Define Zod schema with descriptive comments
3. Implement execute with try-catch returning { success, data/error }
4. Write unit tests in __tests__/
5. Export from category index
6. Add to agent toolkit

### Agent Testing Pattern
1. Create scenario in sandbox/scenarios/
2. Define mock tool responses matching expected failure
3. Run: npm run sandbox:test <scenario-name>
4. If fails: adjust agent prompt or tool descriptions
5. Iterate until validation passes

## Learnings
(This section will be populated during development as we discover patterns, gotchas, and solutions)

## Tool Descriptions That Work Well
- Clear, actionable descriptions
- Specify when to use the tool
- Describe what it returns
- Include prerequisites (e.g., "requires valid pod name")

## Agent Prompt Patterns
- Explicit mode reminders (OBSERVE-ONLY for MVP)
- Structured output format expectations
- Confidence thresholds for escalation
- Evidence-based reasoning
