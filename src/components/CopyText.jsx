import { Dialog } from '@headlessui/react'
import { useRef, useState } from 'react'

export function useCopyText() {
  const [manualText, setManualText] = useState(null)
  const [pending, setPending] = useState(false)
  const writing = useRef(false)

  async function copy(text) {
    if (writing.current) return false
    writing.current = true
    setPending(true)
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      setManualText(text)
      return false
    } finally {
      writing.current = false
      setPending(false)
    }
  }

  const close = () => setManualText(null)
  const fallback = manualText !== null && (
    <Dialog open onClose={close} className="relative z-[100]">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-lg rounded-lg bg-white p-5 text-zinc-900 dark:bg-zinc-900 dark:text-ink">
          <Dialog.Title className="font-semibold">Automatic copy failed</Dialog.Title>
          <Dialog.Description className="my-2 text-sm">Copy the selected text manually.</Dialog.Description>
          <textarea
            aria-label="Text to copy"
            className="w-full rounded border border-zinc-500 bg-transparent p-2 font-mono text-sm"
            rows={manualText.includes('\n') ? 6 : 2}
            readOnly
            value={manualText}
            onFocus={(event) => event.target.select()}
          />
          <button type="button" onClick={close} className="mt-3 rounded bg-primary-500 px-4 py-2 text-dark">Close</button>
        </Dialog.Panel>
      </div>
    </Dialog>
  )

  return { copy, pending, fallback }
}
