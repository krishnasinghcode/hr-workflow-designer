import { forwardRef, type InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-[11.5px] font-medium" style={{ color: 'var(--tx-muted)' }}>
            {label}{props.required && <span className="ml-0.5" style={{ color: '#e05555' }}>*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={className}
          style={{
            height: '30px', width: '100%', borderRadius: '6px',
            border: `1px solid ${error ? '#e05555' : 'var(--border)'}`,
            background: 'var(--bg-panel-alt)', color: 'var(--tx-primary)',
            fontSize: '13px', padding: '0 10px', outline: 'none',
            transition: 'border-color 0.12s ease, box-shadow 0.12s ease',
          }}
          onFocus={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = '0 0 0 2px var(--node-ring)' }}
          onBlur={e  => { e.currentTarget.style.borderColor = error ? '#e05555' : 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}
          {...props}
        />
        {error && <p className="text-[11px]" style={{ color: '#e05555' }}>{error}</p>}
        {hint && !error && <p className="text-[11px]" style={{ color: 'var(--tx-faint)' }}>{hint}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'
