import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { approvalSchema, type ApprovalFormValues } from './schemas'
import { useWorkflowStore } from '@/store/workflowStore'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/FormControls'
import type { ApprovalNodeData } from '@/types/workflow'

const APPROVER_ROLES = [
  { value: 'Manager', label: 'Manager' },
  { value: 'HRBP', label: 'HRBP' },
  { value: 'Director', label: 'Director' },
  { value: 'CEO', label: 'CEO' },
]

interface ApprovalFormProps {
  nodeId: string
  data: ApprovalNodeData
}

export function ApprovalForm({ nodeId, data }: ApprovalFormProps) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData)

  const {
    register,
    watch,
    formState: { errors },
  } = useForm<ApprovalFormValues>({
    resolver: zodResolver(approvalSchema),
    defaultValues: {
      title: data.title,
      approverRole: data.approverRole,
      autoApproveThreshold: data.autoApproveThreshold,
    },
  })

  useEffect(() => {
    const sub = watch((formValues) => {
      updateNodeData(nodeId, { ...formValues } as Partial<ApprovalNodeData>)
    })
    return () => sub.unsubscribe()
  }, [watch, nodeId, updateNodeData])

  return (
    <div className="flex flex-col gap-4">
      <Input
        label="Title"
        required
        placeholder="e.g. Manager Approval"
        error={errors.title?.message}
        {...register('title')}
      />
      <Select
        label="Approver Role"
        options={APPROVER_ROLES}
        {...register('approverRole')}
      />
      <Input
        label="Auto-Approve Threshold (%)"
        type="number"
        min={0}
        max={100}
        placeholder="0"
        hint="Set 0 to disable auto-approval"
        error={errors.autoApproveThreshold?.message}
        {...register('autoApproveThreshold')}
      />
    </div>
  )
}
