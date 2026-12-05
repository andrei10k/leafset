import { useEffect, useState } from 'react'

export interface NumberFieldProps {
  label: string
  value: number | undefined
  placeholder?: string
  disabled?: boolean
  /** Called with the parsed value on blur or Enter. */
  onCommit: (value: number) => void
}

export function NumberField({ label, value, placeholder, disabled, onCommit }: NumberFieldProps) {
  const [draft, setDraft] = useState(value === undefined ? '' : String(value))

  useEffect(() => {
    setDraft(value === undefined ? '' : String(value))
  }, [value])

  const commit = () => {
    const parsed = Number.parseFloat(draft)
    if (!Number.isFinite(parsed)) {
      setDraft(value === undefined ? '' : String(value))
      return
    }
    if (parsed !== value) onCommit(Math.round(parsed))
  }

  return (
    <label className="ls-field">
      <span>{label}</span>
      <input
        type="number"
        inputMode="numeric"
        value={draft}
        placeholder={placeholder}
        disabled={disabled}
        onChange={event => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={event => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
      />
    </label>
  )
}
