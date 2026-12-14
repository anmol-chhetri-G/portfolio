/**
 * Copy text to clipboard with execCommand fallback and notify caller.
 */
export async function copyToClipboard(text, message, onNotify) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      onNotify?.(message)
      return
    }
  } catch {
    // Fall through to legacy textarea selection copy.
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  try {
    document.execCommand('copy')
    onNotify?.(message)
  } catch {
    onNotify?.('Copy failed — copy manually')
  } finally {
    document.body.removeChild(textarea)
  }
}
