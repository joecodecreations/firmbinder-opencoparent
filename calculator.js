{
  const total = document.querySelector('#total')
  const share = document.querySelector('#share')
  const presets = [...document.querySelectorAll('[data-percent]')]
  const note = document.querySelector('#amount-error')
  const text = (name,value) => document.getElementById(name).textContent = value
  const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
  const money = cents => dollars.format(cents/100)
  function update(showError = false) {
    const raw = total.value.trim().replace(/^\$\s*/,'')
    const valid = /^(?:(?:\d{1,7}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{0,2})?|\.\d{1,2})$/.test(raw)
    const cents = valid ? Math.round(Number(raw.replaceAll(',','')) * 100) : 0
    const ok = cents >= 1 && cents <= 999999999
    note.textContent = (showError || raw) && !ok ? 'Enter $0.01 to $9,999,999.99 using up to two decimal places.' : ''
    total.setAttribute('aria-invalid',String(!!note.textContent))
    const pct = Number(share.value)
    const a = Math.round(cents*pct/100)
    const b = cents-a
    share.setAttribute('aria-valuetext',pct+' percent')
    text('percent',pct+'%')
    text('mine',pct+'%')
    text('theirs',(100-pct)+'%')
    for (const button of presets) button.setAttribute('aria-pressed',String(Number(button.dataset.percent)===pct))
    text('my-total',ok ? money(a) : '—')
    text('their-total',ok ? money(b) : '—')
    text('result-copy',ok ? 'For a '+money(cents)+' expense, my share is '+money(a)+' ('+pct+'%) and your share is '+money(b)+' ('+(100-pct)+'%).' : 'Enter the total to calculate both shares.')
    const copyButton = document.querySelector('[data-copy]')
    copyButton.disabled = !ok
    copyButton.querySelector('span').textContent = 'Copy split'
  }
  total.oninput = share.oninput = () => update()
  total.onblur = () => update(true)
  for (const button of presets) button.onclick = () => {share.value=button.dataset.percent;update()}
  document.querySelector('#reset').onclick = () => {total.value='';share.value='50';update();total.focus()}
  update()
}
