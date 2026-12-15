/**
 * Quais casos o treino de PLL ou de OLL sorteia, a partir da escolha guardada
 * nas opções (`settings.trainingCases`) e do progresso nos algoritmos.
 *
 * - `all`: todos (lista vazia = sem restrição);
 * - `learning`: os marcados como "aprendendo" na página Aprender;
 * - `pick`: os escolhidos um por um.
 *
 * Se a escolha não tiver nenhum caso, o treino volta a sortear todos.
 *
 * @param {object} settings
 * @param {Record<string, { level: string }>} algs progresso (`pll:T` → nível)
 * @param {'pll' | 'oll'} set
 * @returns {string[]} ids dos casos, em ordem
 */
export function trainingCaseIds(settings, algs, set) {
  const config = settings.trainingCases?.[set]
  if (config?.scope === 'learning') {
    const prefix = `${set}:`
    return Object.entries(algs ?? {})
      .filter(([key, entry]) => key.startsWith(prefix) && entry.level === 'learning')
      .map(([key]) => key.slice(prefix.length))
      .sort()
  }
  if (config?.scope === 'pick') return [...config.picked].sort()
  return []
}
