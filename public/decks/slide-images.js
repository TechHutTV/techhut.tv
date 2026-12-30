// Let readers scroll on demand. In presentation mode, cache the rest after
// nearby slides load so a later loss of connectivity doesn't interrupt a talk.
(() => {
  const deck = document.querySelector('deck-stage')
  const images = [...deck.querySelectorAll('img[loading="lazy"]')]
  const load = async (image) => {
    image.loading = 'eager'
    await image.decode().catch(() => {}) // One unavailable image shouldn't block the rest.
  }
  const loadAll = () => Promise.all(images.map(load))
  window.addEventListener('beforeprint', loadAll)
  if (deck.hasAttribute('noscale')) loadAll()

  window.addEventListener('load', () => {

    async function preload() {
      if (deck.dataset.mode === 'reading') return
      observer.disconnect()
      for (const image of images) await load(image)
    }
    const observer = new MutationObserver(preload)
    setTimeout(() => {
      observer.observe(deck, { attributes: true, attributeFilter: ['data-mode'] })
      preload()
    }, 3000)
  })
})()
