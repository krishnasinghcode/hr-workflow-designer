import { z } from 'zod'

const keyValuePair = z.object({
  id: z.string(),
  key: z.string(),
  value: z.string(),
})

export const startSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  metadata: z.array(keyValuePair),
})

export const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string(),
  assignee: z.string(),
  dueDate: z.string(),
  customFields: z.array(keyValuePair),
})

export const approvalSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  approverRole: z.enum(['Manager', 'HRBP', 'Director', 'CEO']),
  autoApproveThreshold: z.coerce
    .number()
    .min(0, 'Min 0')
    .max(100, 'Max 100'),
})

export const automatedSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  actionId: z.string().min(1, 'Select an action'),
  actionParams: z.record(z.string()),
})

export const endSchema = z.object({
  endMessage: z.string().min(1, 'End message is required'),
  summaryFlag: z.boolean(),
})

export type StartFormValues = z.infer<typeof startSchema>
export type TaskFormValues = z.infer<typeof taskSchema>
export type ApprovalFormValues = z.infer<typeof approvalSchema>
export type AutomatedFormValues = z.infer<typeof automatedSchema>
export type EndFormValues = z.infer<typeof endSchema>
