import { Trans } from 'react-i18next'

/**
 * Texto traduzido que pode ter partes em negrito (`<b>…</b>` no dicionário).
 */
export function RichText({ k, values, as: Tag = 'p', className }) {
  return (
    <Tag className={className}>
      <Trans i18nKey={k} values={values} components={{ b: <strong className="font-semibold text-foreground" /> }} />
    </Tag>
  )
}
