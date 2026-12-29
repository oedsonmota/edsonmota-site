/* Movimento do painel: a troca de tela entra do lado da aba escolhida e a marca branca desliza de um botão para o outro.
   Só observa o que já muda na página (aba marcada), então continua valendo quando uma lista é redesenhada. */
const calmo = matchMedia("(prefers-reduced-motion:reduce)"), pn = document.getElementById("pn");
const CURVA = "cubic-bezier(.22,.8,.24,1)";
const GRUPOS = [[".pt nav", "[aria-selected=true]"], ["#qb .fl", "[aria-pressed=true]"], ["#dm .dmg", "[aria-pressed=true]"], ["#ktAbas", "[aria-current=true]"]];
const antes = new Map(), nome = b => JSON.stringify({ ...b.dataset }) + b.id;
const entra = (e, x = 0, y = 0) => e.animate([{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: "none" }], { duration: 280, easing: CURVA });

const olha = () => {
  for (const [g, marcado] of GRUPOS) {
    const caixa = pn.querySelector(g), b = caixa?.querySelector(marcado);
    if (!b) { antes.delete(g); continue; }
    const k = nome(b), a = antes.get(g);
    if (a == k) continue;
    antes.set(g, k);
    if (!a || calmo.matches || pn.hidden || !b.checkVisibility()) continue;
    const l = [...caixa.querySelectorAll("button")], de = l.find(z => nome(z) == a);
    if (!de) continue;
    const r = b.getBoundingClientRect(), o = de.getBoundingClientRect();
    if (g != "#dm .dmg") b.animate([{ left: o.left - r.left + "px", top: o.top - r.top + "px", width: o.width + "px", height: o.height + "px" }, { left: 0, top: 0, width: r.width + "px", height: r.height + "px" }], { duration: 300, easing: CURVA, pseudoElement: "::before" });
    const lado = l.indexOf(b) > l.indexOf(de) ? 1 : -1;
    if (g == ".pt nav") { const s = document.getElementById("v" + b.dataset.v); s && entra(s, 22 * lado); }
    else if (g == "#dm .dmg") { const s = caixa.nextElementSibling; s && entra(s, 14 * lado); }
  }
};
new MutationObserver(olha).observe(pn, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-selected", "aria-pressed", "aria-current"] });
olha();

/* Telas de dentro das Demandas (de onde vêm, ligar, voltar) */
const dentro = document.getElementById("dmc");
dentro?.addEventListener("click", e => { e.target.closest("[data-dte],[data-dtr],[data-dza]") && !calmo.matches && requestAnimationFrame(() => entra(dentro, 0, 8)); });
