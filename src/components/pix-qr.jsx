import { useEffect, useState } from 'react'

/**
 * QR Code desenhado em SVG a partir de um texto. A biblioteca `qrcode` só é
 * baixada quando o QR aparece. Fundo sempre branco, para o celular conseguir
 * ler mesmo no tema escuro.
 */
export function QrCode({ text, label, className }) {
  const [matrix, setMatrix] = useState(null)

  useEffect(() => {
    let cancelled = false
    import('qrcode').then(({ default: QRCode }) => {
      if (cancelled) return
      const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' })
      setMatrix({ size: modules.size, get: (row, column) => modules.get(row, column) })
    })
    return () => {
      cancelled = true
    }
  }, [text])

  if (!matrix) return <div className={className} />

  const margin = 2
  const total = matrix.size + margin * 2
  let path = ''
  for (let row = 0; row < matrix.size; row++) {
    for (let column = 0; column < matrix.size; column++) {
      if (matrix.get(row, column)) path += `M${column + margin},${row + margin}h1v1h-1z`
    }
  }

  return (
    <svg viewBox={`0 0 ${total} ${total}`} className={className} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={total} height={total} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  )
}
