import { useEffect, useState } from 'react'
import { fetchAutomations } from '@/api/client'
import type { AutomationAction } from '@/types/workflow'

// Fallback data — used if MSW isn't running or the fetch fails for any reason.
// This guarantees the dropdown is always populated.
const FALLBACK_AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email',       label: 'Send Email',           params: ['to', 'subject', 'body'] },
  { id: 'generate_doc',     label: 'Generate Document',    params: ['template', 'recipient'] },
  { id: 'send_slack',       label: 'Send Slack Message',   params: ['channel', 'message'] },
  { id: 'create_ticket',    label: 'Create JIRA Ticket',   params: ['project', 'summary', 'assignee'] },
  { id: 'update_hris',      label: 'Update HRIS Record',   params: ['employeeId', 'field', 'value'] },
  { id: 'schedule_meeting', label: 'Schedule Meeting',     params: ['title', 'attendees', 'duration'] },
]

interface UseAutomationsResult {
  automations: AutomationAction[]
  loading: boolean
  error: string | null
}

export function useAutomations(): UseAutomationsResult {
  const [automations, setAutomations] = useState<AutomationAction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    setLoading(true)
    fetchAutomations()
      .then((data) => {
        if (!cancelled) {
          // Use API data if it returned a non-empty array, otherwise fall back
          setAutomations(data.length > 0 ? data : FALLBACK_AUTOMATIONS)
          setError(null)
        }
      })
      .catch(() => {
        if (!cancelled) {
          // MSW not running or network error — use fallback silently
          setAutomations(FALLBACK_AUTOMATIONS)
          setError(null)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { automations, loading, error }
}
