/* PILNE TERAZ 3 pkt 2 (doradca 28.11 13:36, Rafał 12:47 „jak to było sprawdzane?”): wspólny pomiar dla bramki pin-every-section
   (Chromium: pin-every-section.mjs, WebKit: pin-every-section-webkit.py). Wykonywany w stronie.
   PES.inventory() — każda sekcja <section id> najwyższego poziomu: liczba opcji = największa grupa przycisków-opcji
   (role=group|tablist|radiogroup albo .nk-sp-steps, przyciski z aria-pressed / aria-selected / aria-current / role=tab|radio,
   także pigułki kroków przypiętej sceny), czy jest przypięta (potomek position:sticky wyższy niż pół okna), tor (wysokość
   sekcji minus okno). PES.sig(id) — podpis bieżącego stanu: indeks wybranej opcji w największej grupie + tekst licznika kroków. */
window.PES = (function () {
  function groups(sec) {
    var gs = [].slice.call(sec.querySelectorAll('[role=group],[role=tablist],[role=radiogroup],.nk-sp-steps,.nk-store-pick'))
    var best = null
    gs.forEach(function (g) {
      var bs = [].slice.call(g.querySelectorAll('button,[role=tab],[role=radio]')).filter(function (b) {
        return b.hasAttribute('aria-pressed') || b.hasAttribute('aria-selected') || b.hasAttribute('aria-checked') || b.getAttribute('role') === 'tab' ||
          b.closest('.nk-sp-steps,.nk-store-pick')
      })
      if (bs.length >= 2 && (!best || bs.length > best.length)) best = bs
    })
    return best || []
  }
  function top(sec) {
    var p = sec.parentElement
    while (p) { if (p.tagName === 'SECTION' && p.id) return false; p = p.parentElement }
    return true
  }
  function pinned(sec) {
    var all = [sec].concat([].slice.call(sec.querySelectorAll('*')))
    for (var i = 0; i < all.length; i++) {
      var c = getComputedStyle(all[i])
      if (c.position === 'sticky' && all[i].getBoundingClientRect().height > innerHeight * 0.4) return true
    }
    return false
  }
  function inventory() {
    return [].slice.call(document.querySelectorAll('section[id]')).filter(top).map(function (s) {
      var r = s.getBoundingClientRect()
      return { id: s.id, options: groups(s).length, pinned: pinned(s), y: Math.round(r.top + scrollY), h: Math.round(r.height),
        hidden: getComputedStyle(s).display === 'none' || r.height < 2 }
    })
  }
  function sig(id) {
    var s = document.getElementById(id)
    var bs = groups(s)
    var on = -1
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i]
      if (b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-selected') === 'true' || b.hasAttribute('aria-current') ||
        b.getAttribute('aria-checked') === 'true') { on = i; break }
    }
    var c = s.querySelector('.nk-sp-count')
    return on + '|' + (c ? c.textContent.trim() : '')
  }
  /* recenzja 61 I5: „przypięta” = scena NAPRAWDĘ trzyma się ekranu w tej chwili (sticky i prostokąt na wysokości swojego top),
     nie sama deklaracja position:sticky w CSS */
  function stuck(id) {
    var s = document.getElementById(id)
    if (s.getBoundingClientRect().top >= 0) return false
    var all = [].slice.call(s.querySelectorAll('*'))
    for (var i = 0; i < all.length; i++) {
      var c = getComputedStyle(all[i])
      if (c.position !== 'sticky') continue
      var r = all[i].getBoundingClientRect()
      if (r.height > innerHeight * 0.4 && Math.abs(r.top - (parseFloat(c.top) || 0)) < 2) return true
    }
    return false
  }
  return { inventory: inventory, sig: sig, stuck: stuck }
})()
