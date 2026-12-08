/**
 * Avisos da inspeção (8 s e 12 s): voz em português pelo próprio navegador
 * ou bipes curtos. Se o navegador não suportar, simplesmente não toca.
 */

const SPOKEN = {
  '8s': 'oito segundos',
  '12s': 'doze segundos',
}

let audioContext = null

function getAudioContext() {
  const AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (!AudioContextClass) return null
  audioContext ??= new AudioContextClass()
  return audioContext
}

function speak(text) {
  const synth = globalThis.speechSynthesis
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'pt-BR'
  utterance.rate = 1.2
  synth.cancel()
  synth.speak(utterance)
}

function beep(count) {
  const context = getAudioContext()
  if (!context) return
  if (context.state === 'suspended') context.resume()
  for (let i = 0; i < count; i++) {
    const start = context.currentTime + i * 0.18
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.value = 880
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.25, start + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.13)
  }
}

/**
 * Toca o aviso escolhido nas opções.
 *
 * @param {'8s'|'12s'} warning
 * @param {'voice'|'beep'|'none'} mode
 */
export function playInspectionAlert(warning, mode) {
  if (mode === 'voice') speak(SPOKEN[warning])
  else if (mode === 'beep') beep(warning === '8s' ? 1 : 2)
}
