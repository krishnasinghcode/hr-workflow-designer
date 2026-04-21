import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { startSchema, type StartFormValues } from './schemas'
import { useWorkflowStore } from '@/store/workflowStore'
import { Input } from '@/components/ui/Input'
import { KeyValueEditor } from '@/components/ui/KeyValueEditor'
import type { StartNodeData } from '@/types/workflow'

interface StartFormProps {
  nodeId: string
  data: StartNodeData
}

export function StartForm({ nodeId, data }: StartFormProps) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData)

  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useForm<StartFormValues>({
    resolver: zodResolver(startSchema),
    defaultValues: {
      title: data.title,
      metadata: data.metadata,
    },
  })

  const values = watch()

  useEffect(() => {
    const sub = watch((formValues) => {
      updateNodeData(nodeId, { ...formValues } as Partial<StartNodeData>)
    })
    return () => sub.unsubscribe()
  }, [watch, nodeId, updateNodeData])

  return (
    <div className="flex flex-col gap-4">
      <Input
        label="Start Title"
        required
        placeholder="e.g. Employee Onboarding"
        error={errors.title?.message}
        {...register('title')}
      />
      <KeyValueEditor
        label="Metadata"
        keyPlaceholder="Key"
        valuePlaceholder="Value"
        value={values.metadata ?? []}
        onChange={(pairs) => setValue('metadata', pairs, { shouldValidate: true })}
      />
    </div>
  )
}
