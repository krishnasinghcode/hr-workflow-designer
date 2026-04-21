import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { endSchema, type EndFormValues } from './schemas'
import { useWorkflowStore } from '@/store/workflowStore'
import { Input } from '@/components/ui/Input'
import { Toggle } from '@/components/ui/FormControls'
import type { EndNodeData } from '@/types/workflow'

interface EndFormProps {
  nodeId: string
  data: EndNodeData
}

export function EndForm({ nodeId, data }: EndFormProps) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData)

  const {
    register,
    watch,
    control,
    formState: { errors },
  } = useForm<EndFormValues>({
    resolver: zodResolver(endSchema),
    defaultValues: {
      endMessage: data.endMessage,
      summaryFlag: data.summaryFlag,
    },
  })

  useEffect(() => {
    const sub = watch((formValues) => {
      updateNodeData(nodeId, { ...formValues } as Partial<EndNodeData>)
    })
    return () => sub.unsubscribe()
  }, [watch, nodeId, updateNodeData])

  return (
    <div className="flex flex-col gap-4">
      <Input
        label="End Message"
        required
        placeholder="e.g. Onboarding complete!"
        error={errors.endMessage?.message}
        {...register('endMessage')}
      />
      <Controller
        name="summaryFlag"
        control={control}
        render={({ field }) => (
          <Toggle
            checked={field.value}
            onChange={field.onChange}
            label="Generate Summary"
            description="Append an execution summary at workflow completion"
          />
        )}
      />
    </div>
  )
}
