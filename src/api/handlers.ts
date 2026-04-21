import { http, HttpResponse, delay } from 'msw'
import type { WorkflowGraph, SimulationResult, SimulationStep } from '@/types/workflow'
import { topologicalOrder } from '@/utils/graphValidation'

const AUTOMATIONS = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'send_slack', label: 'Send Slack Message', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create JIRA Ticket', params: ['project', 'summary', 'assignee'] },
  { id: 'update_hris', label: 'Update HRIS Record', params: ['employeeId', 'field', 'value'] },
  { id: 'schedule_meeting', label: 'Schedule Meeting', params: ['title', 'attendees', 'duration'] },
]

function simulateStep(node: WorkflowGraph['nodes'][number], index: number): SimulationStep {
  const duration = 200 + Math.floor(Math.random() * 800)
  const data = node.data as unknown as Record<string, unknown>

  const messages: Record<string, string> = {
    start: `Workflow initiated: "${String(data.title ?? 'Start')}"`,
    task: `Task "${String(data.title ?? '')}" assigned to ${String(data.assignee || 'Unassigned')} — due ${String(data.dueDate || 'TBD')}`,
    approval: `Approval requested from ${String(data.approverRole ?? 'Manager')} — threshold: ${String(data.autoApproveThreshold ?? 0)}%`,
    automated: `Executing automation "${String(data.actionId ?? 'unknown')}" with ${Object.keys((data.actionParams as object) ?? {}).length} param(s)`,
    end: `Workflow complete — ${String(data.endMessage ?? 'Done')}`,
  }

  return {
    nodeId: node.id,
    nodeKind: node.type,
    nodeTitle: String(data.title ?? data.endMessage ?? node.type),
    status: index % 7 === 5 ? 'skipped' : 'success', // occasional mock skip
    message: messages[node.type] ?? 'Processing…',
    durationMs: duration,
  }
}

export const handlers = [
  http.get('/api/automations', async () => {
    await delay(300)
    return HttpResponse.json(AUTOMATIONS)
  }),

  http.post('/api/simulate', async ({ request }) => {
    await delay(600)
    const graph = (await request.json()) as WorkflowGraph

    const ordered = topologicalOrder(graph.nodes, graph.edges)
    const steps: SimulationStep[] = ordered.map((node, i) => simulateStep(node, i))
    const totalDurationMs = steps.reduce((acc, s) => acc + s.durationMs, 0)

    const endNode = ordered.find((n) => n.type === 'end')
    const endData = endNode?.data as { endMessage?: string; summaryFlag?: boolean } | undefined

    const result: SimulationResult = {
      success: true,
      totalDurationMs,
      steps,
      summary: endData?.summaryFlag
        ? `Workflow executed ${steps.length} steps in ${(totalDurationMs / 1000).toFixed(2)}s`
        : undefined,
    }

    return HttpResponse.json(result)
  }),
]
