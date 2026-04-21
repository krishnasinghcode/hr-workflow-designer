import { Plus, Trash2 } from 'lucide-react'
import { Input } from './Input'
import { generateId } from '@/utils/cn'
import type { KeyValuePair } from '@/types/workflow'

interface KeyValueEditorProps {
  value: KeyValuePair[]; onChange: (pairs: KeyValuePair[]) => void
  label?: string; keyPlaceholder?: string; valuePlaceholder?: string
}

export function KeyValueEditor({ value, onChange, label = 'Custom Fields', keyPlaceholder = 'Key', valuePlaceholder = 'Value' }: KeyValueEditorProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-[11.5px] font-medium" style={{ color: 'var(--tx-muted)' }}>{label}</span>
        <button
          type="button"
          onClick={() => onChange([...value, { id: generateId(), key: '', value: '' }])}
          className="flex items-center gap-1 text-[11px] px-2 py-1 rounded transition-colors duration-100"
          style={{ color: 'var(--accent)', background: 'var(--accent-muted)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '0.8' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1' }}
        >
          <Plus className="h-3 w-3" />Add
        </button>
      </div>
      {value.length === 0 && <p className="text-[11px] italic" style={{ color: 'var(--tx-faint)' }}>No fields yet.</p>}
      <div className="flex flex-col gap-1.5">
        {value.map((pair) => (
          <div key={pair.id} className="flex gap-1.5 items-center">
            <Input placeholder={keyPlaceholder} value={pair.key} onChange={(e) => onChange(value.map((p) => p.id === pair.id ? { ...p, key: e.target.value } : p))} className="flex-1" />
            <Input placeholder={valuePlaceholder} value={pair.value} onChange={(e) => onChange(value.map((p) => p.id === pair.id ? { ...p, value: e.target.value } : p))} className="flex-1" />
            <button type="button" onClick={() => onChange(value.filter((p) => p.id !== pair.id))}
              className="flex items-center justify-center w-6 h-6 rounded shrink-0 transition-colors duration-100"
              style={{ color: 'var(--tx-muted)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#e05555'; (e.currentTarget as HTMLElement).style.background = 'rgba(224,85,85,0.1)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--tx-muted)'; (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            ><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>
    </div>
  )
}
