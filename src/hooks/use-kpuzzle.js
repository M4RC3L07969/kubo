import { useEffect, useState } from 'react'

let loading = null

/** O 3x3 do cubing.js (`KPuzzle`), carregado uma vez e compartilhado; `null` até carregar. */
export function useKpuzzle() {
  const [kpuzzle, setKpuzzle] = useState(null)

  useEffect(() => {
    let active = true
    loading ??= import('cubing/puzzles').then(({ cube3x3x3 }) => cube3x3x3.kpuzzle())
    loading.then((value) => {
      if (active) setKpuzzle(value)
    })
    return () => {
      active = false
    }
  }, [])

  return kpuzzle
}
