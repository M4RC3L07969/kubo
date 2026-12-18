import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { parseTypedTime } from '@/lib/typed-time'

/**
 * Campo para digitar o tempo feito num timer físico. Enter salva com o
 * embaralhamento da tela; o campo limpa e continua com o foco.
 *
 * @param {{ onSave: (result: { ms: number, penalty: string }) => void, disabled?: boolean }} props
 */
export function TypedTimeEntry({ onSave, disabled = false }) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [invalid, setInvalid] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!document.querySelector('[role="dialog"]')) inputRef.current?.focus()
  }, [])

  function save(event) {
    event.preventDefault()
    const result = parseTypedTime(text)
    if (!result) {
      setInvalid(true)
      return
    }
    onSave(result)
    setText('')
    setInvalid(false)
    inputRef.current?.focus()
  }

  return (
    <form onSubmit={save} className="flex w-full max-w-sm flex-col items-center gap-2" data-no-timer>
      <label htmlFor="typed-time" className="sr-only">
        {t('timerInput.typing.label')}
      </label>
      <div className="flex w-full gap-2">
        <Input
          id="typed-time"
          ref={inputRef}
          data-testid="typed-time"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setInvalid(false)
          }}
          inputMode="decimal"
          autoComplete="off"
          disabled={disabled}
          placeholder="12.34"
          aria-invalid={invalid}
          aria-describedby="typed-time-help"
          className="h-14 text-center font-timer text-3xl tabular-nums"
        />
        <Button type="submit" className="h-14" disabled={disabled || !text.trim()}>
          {t('timerInput.typing.save')}
        </Button>
      </div>
      <p id="typed-time-help" className={invalid ? 'text-sm text-destructive' : 'text-xs text-muted-foreground'} data-testid="typed-time-help">
        {t(invalid ? 'timerInput.typing.invalid' : 'timerInput.typing.help')}
      </p>
    </form>
  )
}
