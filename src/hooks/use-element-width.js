import { useEffect, useState } from 'react'

/**
 * Largura atual de um elemento, atualizada quando ele muda de tamanho.
 * Devolve `[ref, largura]`: passe `ref` no `ref` do elemento.
 *
 * @param {number} fallback largura usada antes da primeira medição
 * @returns {[(element: HTMLElement | null) => void, number]}
 */
export function useElementWidth(fallback = 600) {
  const [element, setElement] = useState(null)
  const [width, setWidth] = useState(fallback)

  useEffect(() => {
    if (!element) return undefined
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])

  return [setElement, width]
}
