import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { taskSchema, type TaskFormValues } from './schemas'
import { useWorkflowStore } from '@/store/workflowStore'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/FormControls'
import { KeyValueEditor } from '@/components/ui/KeyValueEditor'
import type { TaskNodeData } from '@/types/workflow'

interface TaskFormProps {
  nodeId: string
  data: TaskNodeData
}

export function TaskForm({ nodeId, data }: TaskFormProps) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData)

  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: data.title,
      description: data.description,
      assignee: data.assignee,
      dueDate: data.dueDate,
      customFields: data.customFields,
    },
  })

  const values = watch()

  useEffect(() => {
    const sub = watch((formValues) => {
      updateNodeData(nodeId, { ...formValues } as Partial<TaskNodeData>)
    })
    return () => sub.unsubscribe()
  }, [watch, nodeId, updateNodeData])

  return (
    <div className="flex flex-col gap-4">
      <Input
        label="Title"
        required
        placeholder="e.g. Collect Documents"
        error={errors.title?.message}
        {...register('title')}
      />
      <Textarea
        label="Description"
        placeholder="Describe what needs to be done…"
        {...register('description')}
      />
      <Input
        label="Assignee"
        placeholder="e.g. hr-team@company.com"
        {...register('assignee')}
      />
      <Input
        label="Due Date"
        type="date"
        {...register('dueDate')}
      />
      <KeyValueEditor
        label="Custom Fields"
        value={values.customFields ?? []}
        onChange={(pairs) => setValue('customFields', pairs)}
      />
    </div>
  )
}
