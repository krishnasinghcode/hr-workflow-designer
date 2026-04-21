import { describe, it, expect } from 'vitest'
import {
  startSchema,
  taskSchema,
  approvalSchema,
  automatedSchema,
  endSchema,
} from '@/components/forms/schemas'

// ─── Start schema ─────────────────────────────────────────────────────────────

describe('startSchema', () => {
  it('accepts valid data', () => {
    const result = startSchema.safeParse({ title: 'Onboarding', metadata: [] })
    expect(result.success).toBe(true)
  })

  it('rejects empty title', () => {
    const result = startSchema.safeParse({ title: '', metadata: [] })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('title')
    }
  })

  it('accepts metadata key-value pairs', () => {
    const result = startSchema.safeParse({
      title: 'Start',
      metadata: [{ id: '1', key: 'dept', value: 'Engineering' }],
    })
    expect(result.success).toBe(true)
  })
})

// ─── Task schema ──────────────────────────────────────────────────────────────

describe('taskSchema', () => {
  const valid = {
    title: 'Collect Docs',
    description: 'Gather all required documents',
    assignee: 'hr@co.com',
    dueDate: '2025-01-01',
    customFields: [],
  }

  it('accepts valid data', () => {
    expect(taskSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects empty title', () => {
    const result = taskSchema.safeParse({ ...valid, title: '' })
    expect(result.success).toBe(false)
  })

  it('allows empty optional fields', () => {
    const result = taskSchema.safeParse({ ...valid, assignee: '', dueDate: '' })
    expect(result.success).toBe(true)
  })
})

// ─── Approval schema ──────────────────────────────────────────────────────────

describe('approvalSchema', () => {
  const valid = { title: 'Manager Approval', approverRole: 'Manager' as const, autoApproveThreshold: 0 }

  it('accepts valid data', () => {
    expect(approvalSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects threshold below 0', () => {
    const result = approvalSchema.safeParse({ ...valid, autoApproveThreshold: -1 })
    expect(result.success).toBe(false)
  })

  it('rejects threshold above 100', () => {
    const result = approvalSchema.safeParse({ ...valid, autoApproveThreshold: 101 })
    expect(result.success).toBe(false)
  })

  it('accepts all valid approver roles', () => {
    const roles = ['Manager', 'HRBP', 'Director', 'CEO'] as const
    roles.forEach((role) => {
      expect(approvalSchema.safeParse({ ...valid, approverRole: role }).success).toBe(true)
    })
  })

  it('rejects invalid approver role', () => {
    const result = approvalSchema.safeParse({ ...valid, approverRole: 'Intern' })
    expect(result.success).toBe(false)
  })
})

// ─── Automated schema ─────────────────────────────────────────────────────────

describe('automatedSchema', () => {
  const valid = { title: 'Send Email', actionId: 'send_email', actionParams: { to: 'a@b.com' } }

  it('accepts valid data', () => {
    expect(automatedSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects empty actionId', () => {
    const result = automatedSchema.safeParse({ ...valid, actionId: '' })
    expect(result.success).toBe(false)
  })

  it('accepts empty actionParams', () => {
    const result = automatedSchema.safeParse({ ...valid, actionParams: {} })
    expect(result.success).toBe(true)
  })
})

// ─── End schema ───────────────────────────────────────────────────────────────

describe('endSchema', () => {
  it('accepts valid data', () => {
    const result = endSchema.safeParse({ endMessage: 'Done!', summaryFlag: true })
    expect(result.success).toBe(true)
  })

  it('rejects empty endMessage', () => {
    const result = endSchema.safeParse({ endMessage: '', summaryFlag: false })
    expect(result.success).toBe(false)
  })

  it('accepts summaryFlag as false', () => {
    const result = endSchema.safeParse({ endMessage: 'Complete', summaryFlag: false })
    expect(result.success).toBe(true)
  })
})
