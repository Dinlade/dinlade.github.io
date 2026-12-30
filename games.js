const source = new URLSearchParams(location.search).get('from')
const cards = [...document.querySelectorAll('#games article')]
if (cards.some(card => card.id === source)) loadGames()

async function loadGames() {
  const section = document.querySelector('#games')
  document.body.classList.add('studio')
  document.querySelector('.hero').hidden = true
  const heading = document.createElement('h1')
  heading.textContent = document.title = 'Наши игры'
  section.prepend(heading)
  const status = document.createElement('p')
  status.textContent = 'Загружаем игры…'
  section.append(status)
  const gallery = document.querySelector('#gallery')
  gallery.hidden = true
  for (const card of cards) card.hidden = true
  let config
  try {
    if (new URLSearchParams(location.search).has('draft') && sessionStorage.getItem('studio-preview')) {
      config = JSON.parse(sessionStorage.getItem('studio-preview'))
      heading.textContent = 'Наши игры · Черновик'
    } else {
      const response = await fetch('games.json', {cache: 'no-cache', signal: AbortSignal.timeout?.(6000)})
      if (!response.ok) throw Error()
      config = await response.json()
    }
  } catch {
    status.textContent = 'Не удалось обновить каталог. '
    const retry = document.createElement('button')
    retry.textContent = 'Повторить'
    retry.onclick = () => location.reload()
    status.append(retry)
    return
  }
  const today = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10)
  const active = []
  for (const card of cards) {
    const game = config?.[card.id]
    if (card.id === source || game?.enabled !== true || (game.start && today < game.start) ||
        (game.end && today > game.end) || !/^com\.industrialempire\.[a-z][a-z0-9_]*$/.test(game.package)) continue
    const link = document.querySelector('a.download').cloneNode(true)
    link.href = 'https://www.rustore.ru/catalog/app/' + game.package
    link.setAttribute('aria-label', 'Скачать в RuStore ' + card.querySelector('h2').textContent)
    card.querySelector('.actions').firstElementChild.replaceWith(link)
    if (game.text) card.querySelector('.intro').textContent = game.text
    card.hidden = false
    active.push(card.id)
  }
  status.hidden = active.length > 0
  status.textContent = 'Сейчас других игр нет. Загляните позже.'
  gallery.hidden = !active.length
  document.querySelector('a[href="#gallery"]:not(.preview)').hidden = !active.length
  for (const button of picker.querySelectorAll('button')) button.hidden = !active.includes(button.dataset.select)
  picker.hidden = active.length < 2
  if (active.length) selectGame(active[0])
}
