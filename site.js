const find = q => document.querySelector(q)
const all = q => [...document.querySelectorAll(q)]
const menu = find('.menu')
const nav = find('nav')
function toggleNav(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  nav.classList.toggle('open', open)
}
menu.onclick = () => toggleNav(!nav.classList.contains('open'))
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleNav(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false)
    menu.focus()
  }
})
function showSample(id) {
  for (const b of all('[data-panel]')) {
    const active = id === b.dataset.panel
    b.setAttribute('aria-expanded', String(active))
    document.getElementById(b.getAttribute('aria-controls')).hidden = !active
  }
  find('.stage').dataset.current = id
}
for (const b of all('[data-panel]')) {
  b.onclick = () => {
    showSample(b.dataset.panel)
    if (matchMedia('(max-width:850px)').matches) b.scrollIntoView({block:'start'})
  }
}
for (const link of all('[data-pick]')) {
  link.onclick = () => showSample(link.dataset.pick)
}
const dialog = find('dialog')
const form = find('form')
const title = find('#join-title')
const email = find('#email')
const error = find('#error')
const submit = find('button[type=submit]')
function message(text = '') {
  error.textContent = text
  email.setAttribute('aria-invalid', String(!!text))
}
function joined(yes) {
  title.textContent = yes ? 'You’re on the list!' : 'Join the waitlist'
  form.hidden = yes
  find('#success').hidden = !yes
}
all('[data-join]').forEach(b => b.onclick = () => {
  if (!submit.disabled) {
    joined(false)
    message()
  }
  dialog.showModal()
})
find('.close').onclick = find('[data-done]').onclick = () => dialog.close()
dialog.addEventListener('click', e => {
  if (e.target === dialog) {
    const box = dialog.getBoundingClientRect()
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close()
  }
})
email.oninput = () => message()
form.onsubmit = async e => {
  e.preventDefault()
  if (submit.disabled) return
  if (!email.validity.valid || !email.value.split('@')[1]?.includes('.')) {
    message('Enter a valid email address, like name@example.com.')
    email.focus()
    return
  }
  message()
  submit.disabled = true
  email.readOnly = true
  submit.querySelector('span').textContent = 'Joining…'
  try {
    const response = await fetch('https://opencoparent-waitlist-897755244922.us-central1.run.app/api/waitlist', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(16000),
      body: JSON.stringify({email:email.value.trim(), website:form.elements.website.value})
    })
    if (response.status === 429) return message('Too many tries. Please wait a minute and try again.')
    if (response.status === 400) return message('Please check your email address and try again.')
    if (!response.ok || !(await response.json()).ok) throw Error()
    form.reset()
    joined(true)
    if (dialog.open) find('[data-done]').focus()
  } catch {
    message('We couldn’t confirm your signup. Please try again or contact support@firmbinder.com.')
  } finally {
    submit.disabled = false
    email.readOnly = false
    submit.querySelector('span').textContent = 'Notify me at launch'
  }
}
for (const b of all('[data-copy]')) {
  const label = b.querySelector('span')
  const idle = label.textContent
  let timer
  b.onclick = async () => {
    clearTimeout(timer)
    const target = document.getElementById(b.dataset.copy)
    try {
      await navigator.clipboard.writeText(target.textContent)
      label.textContent = 'Copied!'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(target)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      label.textContent = 'Text selected. Use Copy to save it.'
    }
    timer = setTimeout(() => { label.textContent = idle }, 2600)
  }
}
