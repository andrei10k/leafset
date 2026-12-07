import { useEffect, useState } from 'react'

export interface TextFieldProps {
  label: string
  value: string
  placeholder?: string
  disabled?: boolean
  /** Called with the trimmed value on blur or Enter. */
  onCommit: (value: string) => void
}

export function TextField({ label, value, placeholder, disabled, onCommit }: TextFieldProps) {
  const [draft, setDraft] = useState(value)

  useEffect(() => {
    setDraft(value)
  }, [value])

  const commit = () => {
    const next = draft.trim()
    if (next && next !== value) onCommit(next)
    else if (!next) setDraft(value)
  }

  return (
    <label className="ls-field is-text">
      <span>{label}</span>
      <input
        type="text"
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
