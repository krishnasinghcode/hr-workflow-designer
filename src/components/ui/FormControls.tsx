import { forwardRef, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

// ─── Select ───────────────────────────────────────────────────────────────────
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string; error?: string; options: { value: string; label: string }[]
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="flex flex-col gap-1">
        {label && <label htmlFor={inputId} className="text-[11.5px] font-medium" style={{ color: 'var(--tx-muted)' }}>{label}{props.required && <span style={{ color: '#e05555' }}>*</span>}</label>}
        <select ref={ref} id={inputId}
          style={{ height:'30px', width:'100%', borderRadius:'6px', border:`1px solid ${error ? '#e05555' : 'var(--border)'}`, background:'var(--bg-panel-alt)', color:'var(--tx-primary)', fontSize:'13px', padding:'0 10px', outline:'none', cursor:'pointer', transition:'border-color 0.12s ease' }}
          onFocus={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = '0 0 0 2px var(--node-ring)' }}
          onBlur={e  => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}
          {...props}
        >
          {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        {error && <p className="text-[11px]" style={{ color: '#e05555' }}>{error}</p>}
      </div>
    )
  }
)
Select.displayName = 'Select'

// ─── Textarea ─────────────────────────────────────────────────────────────────
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> { label?: string; error?: string }

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="flex flex-col gap-1">
        {label && <label htmlFor={inputId} className="text-[11.5px] font-medium" style={{ color: 'var(--tx-muted)' }}>{label}</label>}
        <textarea ref={ref} id={inputId} rows={3}
          style={{ width:'100%', borderRadius:'6px', border:`1px solid ${error ? '#e05555' : 'var(--border)'}`, background:'var(--bg-panel-alt)', color:'var(--tx-primary)', fontSize:'13px', padding:'7px 10px', outline:'none', resize:'none', lineHeight:'1.5', transition:'border-color 0.12s ease' }}
          onFocus={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = '0 0 0 2px var(--node-ring)' }}
          onBlur={e  => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}
          {...props}
        />
        {error && <p className="text-[11px]" style={{ color: '#e05555' }}>{error}</p>}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'

// ─── Toggle ───────────────────────────────────────────────────────────────────
interface ToggleProps { checked: boolean; onChange: (v: boolean) => void; label?: string; description?: string }

export function Toggle({ checked, onChange, label, description }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        {label && <p className="text-[11.5px] font-medium" style={{ color: 'var(--tx-muted)' }}>{label}</p>}
        {description && <p className="text-[11px]" style={{ color: 'var(--tx-faint)' }}>{description}</p>}
      </div>
      <button
        type="button" role="switch" aria-checked={checked}
        onClick={() => onChange(!checked)}
        style={{ width:36, height:20, borderRadius:10, border:'none', cursor:'pointer', padding:2, transition:'background 0.2s ease', background: checked ? 'var(--accent)' : 'var(--border-strong)', display:'flex', alignItems:'center' }}
      >
        <span style={{ width:16, height:16, borderRadius:'50%', background:'white', display:'block', transform: checked ? 'translateX(16px)' : 'translateX(0)', transition:'transform 0.2s ease', boxShadow:'0 1px 3px rgba(0,0,0,0.2)' }} />
      </button>
    </div>
  )
}
