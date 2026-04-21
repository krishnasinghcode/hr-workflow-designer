import { describe, it, expect } from 'vitest'
import { fetchAutomations, simulateWorkflow } from '@/api/client'
import type { WorkflowGraph } from '@/types/workflow'

const VALID_GRAPH: WorkflowGraph = {
  nodes: [
    { id: 's', type: 'start', position: { x: 0, y: 0 }, data: { kind: 'start', title: 'Start', metadata: [] } },
    { id: 't', type: 'task', position: { x: 0, y: 100 }, data: { kind: 'task', title: 'Task', description: '', assignee: '', dueDate: '', customFields: [] } },
    { id: 'e', type: 'end', position: { x: 0, y: 200 }, data: { kind: 'end', endMessage: 'Done', summaryFlag: false } },
  ],
  edges: [
    { id: 'e1', source: 's', target: 't' },
    { id: 'e2', source: 't', target: 'e' },
  ],
}

describe('fetchAutomations', () => {
  it('returns a list of automation actions', async () => {
    const automations = await fetchAutomations()
    expect(Array.isArray(automations)).toBe(true)
    expect(automations.length).toBeGreaterThan(0)
  })

  it('each action has id, label, and params', async () => {
    const automations = await fetchAutomations()
    automations.forEach((action) => {
      expect(action).toHaveProperty('id')
      expect(action).toHaveProperty('label')
      expect(action).toHaveProperty('params')
      expect(Array.isArray(action.params)).toBe(true)
    })
  })

  it('includes send_email action', async () => {
    const automations = await fetchAutomations()
    const sendEmail = automations.find((a) => a.id === 'send_email')
    expect(sendEmail).toBeDefined()
    expect(sendEmail?.params).toContain('to')
  })
})

describe('simulateWorkflow', () => {
  it('returns a simulation result', async () => {
    const result = await simulateWorkflow(VALID_GRAPH)
    expect(result).toHaveProperty('success')
    expect(result).toHaveProperty('steps')
    expect(result).toHaveProperty('totalDurationMs')
  })

  it('returns steps for each node', async () => {
    const result = await simulateWorkflow(VALID_GRAPH)
    expect(result.steps).toHaveLength(VALID_GRAPH.nodes.length)
  })

  it('each step has required fields', async () => {
    const result = await simulateWorkflow(VALID_GRAPH)
    result.steps.forEach((step) => {
      expect(step).toHaveProperty('nodeId')
      expect(step).toHaveProperty('nodeKind')
      expect(step).toHaveProperty('nodeTitle')
      expect(step).toHaveProperty('status')
      expect(step).toHaveProperty('message')
      expect(step).toHaveProperty('durationMs')
    })
  })

  it('totalDurationMs equals sum of step durations', async () => {
    const result = await simulateWorkflow(VALID_GRAPH)
    const summed = result.steps.reduce((acc, s) => acc + s.durationMs, 0)
    expect(result.totalDurationMs).toBe(summed)
  })
})
