const picker = document.querySelector('.picker')
const galleries = document.querySelectorAll('[data-gallery]')
function selectGame(game) {
  for (const group of galleries) group.hidden = group.dataset.gallery !== game
  for (const button of picker.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', button.dataset.select === game)
  }
}
for (const link of document.querySelectorAll('[data-select]')) {
  link.addEventListener('click', () => selectGame(link.dataset.select))
}
selectGame([...galleries].find(group => '#' + group.dataset.gallery === location.hash)?.dataset.gallery || 'empire')
picker.hidden = false

const dialog = document.querySelector('dialog')
const photo = dialog.querySelector('img')
let images
let current
function show(index) {
  current = (index + images.length) % images.length
  photo.src = images[current].src
  photo.alt = images[current].alt
  dialog.querySelector('span').textContent = (current + 1) + ' / ' + images.length + ' · ' + photo.alt
}
if (dialog.showModal) {
  for (const group of galleries) {
    group.querySelectorAll('a').forEach((link, index) => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return
        event.preventDefault()
        images = group.querySelectorAll('img')
        show(index)
        dialog.showModal()
      })
    })
  }
}
dialog.querySelector('.close').onclick = () => dialog.close()
dialog.querySelector('.prev').onclick = () => show(current - 1)
dialog.querySelector('.next').onclick = () => show(current + 1)
dialog.onclick = event => {
  if (event.target === dialog) dialog.close()
}
dialog.onkeydown = event => {
  if (event.key === 'ArrowLeft') show(current - 1)
  if (event.key === 'ArrowRight') show(current + 1)
}
let start
photo.ontouchstart = event => { start = event.touches[0] }
photo.ontouchend = event => {
  const end = event.changedTouches[0]
  const dx = end.clientX - start.clientX
  if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY))) {
    show(current + (dx > 0 ? -1 : 1))
  }
}
