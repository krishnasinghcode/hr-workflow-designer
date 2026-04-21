import { useEffect } from 'react'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { automatedSchema, type AutomatedFormValues } from './schemas'
import { useWorkflowStore } from '@/store/workflowStore'
import { useAutomations } from '@/hooks/useAutomations'
import { Input } from '@/components/ui/Input'
import type { AutomatedNodeData } from '@/types/workflow'

interface AutomatedFormProps {
  nodeId: string
  data: AutomatedNodeData
}

export function AutomatedForm({ nodeId, data }: AutomatedFormProps) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData)
  const { automations, loading } = useAutomations()

  const { register, control, watch, setValue, formState: { errors } } =
    useForm<AutomatedFormValues>({
      resolver: zodResolver(automatedSchema),
      defaultValues: {
        title: data.title,
        actionId: data.actionId ?? '',
        actionParams: data.actionParams ?? {},
      },
    })

  // useWatch is more reliable than watch() for derived state
  const selectedActionId = useWatch({ control, name: 'actionId' })
  const selectedAction = automations.find((a) => a.id === selectedActionId)

  // When the user picks a different action, reset params to empty strings
  // keyed by the new action's param names
  useEffect(() => {
    if (!selectedAction) return
    const fresh: Record<string, string> = {}
    selectedAction.params.forEach((p) => {
      fresh[p] = ''
    })
    setValue('actionParams', fresh, { shouldValidate: false })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedActionId])           // intentionally only on actionId change

  // Sync all form changes into the Zustand store
  useEffect(() => {
    const sub = watch((formValues) => {
      updateNodeData(nodeId, formValues as Partial<AutomatedNodeData>)
    })
    return () => sub.unsubscribe()
  }, [watch, nodeId, updateNodeData])

  return (
    <div className="flex flex-col gap-4">
      <Input
        label="Title"
        required
        placeholder="e.g. Send Welcome Email"
        error={errors.title?.message}
        {...register('title')}
      />

      {/* Use Controller so the select value is fully controlled by RHF */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-surface-600">
          Action <span className="text-danger-500">*</span>
        </label>
        <Controller
          name="actionId"
          control={control}
          render={({ field }) => (
            <select
              {...field}
              className="h-8 w-full rounded-lg border border-surface-200 bg-white px-3 text-sm text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-150 cursor-pointer disabled:bg-surface-50"
              disabled={loading}
            >
              <option value="">
                {loading ? 'Loading actions…' : 'Select an action…'}
              </option>
              {automations.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          )}
        />
        {errors.actionId && (
          <p className="text-xs text-danger-500">{errors.actionId.message}</p>
        )}
      </div>

      {/* Dynamic param inputs — rendered when an action with params is selected */}
      {selectedAction && selectedAction.params.length > 0 && (
        <div className="flex flex-col gap-3 rounded-lg border border-surface-100 bg-surface-50 p-3 animate-fade-in">
          <p className="text-xs font-medium text-surface-500 uppercase tracking-wide">
            Action Parameters
          </p>
          {selectedAction.params.map((param) => (
            <Controller
              key={`${selectedActionId}-${param}`}
              name={`actionParams.${param}`}
              control={control}
              defaultValue=""
              render={({ field }) => (
                <Input
                  label={param.charAt(0).toUpperCase() + param.slice(1)}
                  placeholder={`Enter ${param}…`}
                  {...field}
                  value={field.value ?? ''}
                />
              )}
            />
          ))}
        </div>
      )}

      {/* Helpful empty state */}
      {!loading && !selectedActionId && (
        <p className="text-xs text-surface-400 italic">
          Select an action above to configure its parameters.
        </p>
      )}
    </div>
  )
}
