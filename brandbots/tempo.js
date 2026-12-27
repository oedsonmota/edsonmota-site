/* Seção do tempo: a semana começa cheia, os sete agentes levam uma tarefa cada um e o espaço livre vira estratégia.
   O HTML já é o estado final. Este arquivo só anima e põe os agentes vivos no lugar das fotos. */
const cena = document.querySelector("#semana_"), tela = cena?.querySelector("canvas");
const v = new URL(import.meta.url).search, calma = matchMedia("(prefers-reduced-motion:reduce)").matches;
/* Na ordem das tarefas. A largura compensa a forma de cada um, para as cabeças ficarem na mesma altura. */
const TIME = [["Rolando", .82, 1], ["Fatia", .65, 1.16], ["Quadra", .75, 1.05], ["Astro", .89, .94], ["Hexa", .775, 1.04], ["Pipa", .89, .94], ["Ponta", .785, 1.03]];
const CHEGA = .5, LEVA = 2, PASSO = .46, VOO = .62;

const monta = async () => {
  const { World, pronto } = await import("./agents.js" + v);
  await pronto;
  const lis = [...cena.querySelectorAll(".tqc li")], pecas = lis.map(l => l.querySelector(".tqe")), tarefas = [...cena.querySelectorAll(".an i")], vida = [...cena.querySelectorAll(".tqv li")];
  const caixa = e => { let x = 0, y = 0; for (let n = e; n && n != cena; n = n.offsetParent) x += n.offsetLeft, y += n.offsetTop; return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };

  class Tempo extends World {
    fit() {
      const w = this.w = this.cv.clientWidth, h = this.h = this.cv.clientHeight, k = this.k = Math.min(devicePixelRatio || 1, 2);
      this.cv.width = Math.round(w * k); this.cv.height = Math.round(h * k); this.c.setTransform(k, 0, 0, k, 0, 0);
      /* Cada tarefa cobre um pedaço da semana. O espaço abre quando sai a última que está sobre ele. */
      const r = tarefas.map(caixa), q = vida.map(caixa);
      this.abre = q.map(a => Math.max(...r.map((b, i) => b.x < a.x + a.w - 2 && b.x + b.w > a.x + 2 && b.y < a.y + a.h - 2 && b.y + b.h > a.y + 2 ? i : -1)));
      this.g.forEach((g, i) => {
        const l = caixa(lis[i]), p = caixa(pecas[i]), base = l.y + l.h, alto = base - p.y - p.h;
        g.S = Math.min((alto - 2) / TIME[i][1], l.w * TIME[i][2]); g.x = l.x + l.w / 2; g.y = base - 2; g.alt = .55; g.p = -1;
      });
      this.idle = 1e9; this.draw(0);
    }
    zera() {
      this.T = 0; this.saiu = -1; this.fim = 0; this.voos?.forEach(a => a.cancel()); this.voos = [];
      cena.classList.add("anda"); [...vida, ...pecas].forEach(e => e.classList.remove("tqa"));
      this.g.forEach((g, i) => { g.in = -9; g.j = null; });
      this.vai = 0;
    }
    comeca() { if (this.vai) return; this.vai = 1; this.g.forEach((g, i) => { g.in = -(CHEGA + i * .11) * 1.9; }); }
    leva(i) {
      const t = tarefas[i], a = caixa(t), b = caixa(pecas[i]), g = this.g[i], x = b.x + b.w / 2 - a.x - a.w / 2, y = b.y + b.h / 2 - a.y - a.h / 2, s = `scale(${b.w / a.w},${b.h / a.h})`;
      t.style.zIndex = 5; g.pula(g.S * .17, 0);
      this.voos.push(t.animate([
        { transform: "none", opacity: 1, easing: "cubic-bezier(.3,0,.5,1)" },
        { transform: "translate(0,-9px) scale(1.04) rotate(-2.5deg)", opacity: 1, offset: .24, easing: "cubic-bezier(.55,0,.45,1)" },
        { transform: `translate(${x}px,${y}px) ${s}`, opacity: 1, offset: .9 },
        { transform: `translate(${x}px,${y}px) ${s}`, opacity: 0 }], { duration: VOO * 1000, fill: "forwards" }));
      this.olha = { g: { x: a.x + a.w / 2, y: a.y + a.h, S: 0 }, f: 1, ate: this.t + .5 };
    }
    roteiro(dt) {
      if (!this.vai) return;
      this.T += dt; const T = this.T - LEVA;
      for (let i = this.saiu + 1; i < 7 && T >= i * PASSO; i++) { this.saiu = i; this.leva(i); }
      pecas.forEach((p, i) => { if (T >= i * PASSO + VOO * .86 && !p.classList.contains("tqa")) { p.classList.add("tqa"); this.g[i].empurra(.9); } });
      this.abre.forEach((k, i) => { if (T >= k * PASSO + .3) vida[i].classList.add("tqa"); });
      /* Depois da cena, um de cada vez dá um pulinho com a peça. */
      if (T > 7 * PASSO + 1 && (this.fim -= dt) <= 0) { const g = this.g[Math.random() * 7 | 0]; g.pula(g.S * .11); this.fim = 1.1 + Math.random() * 1.3; }
    }
    draw(dt = 0) {
      if (this.calm && this.g[0].in < 1) this.g.forEach(g => { g.in = 1; });
      if (dt && !this.calm && this.abre) this.roteiro(dt);
      super.draw(dt);
      /* A peça anda junto com quem carrega. */
      this.g.forEach((g, i) => { if (g.q) { const y = g.q.y - g.S * TIME[i][1] * (g.q.sy - 1); pecas[i].style.transform = `translate(${g.q.x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${(g.q.r * .6).toFixed(4)}rad)`; } });
    }
  }
  const m = window.gbTempo = new Tempo(tela, TIME.map(t => t[0]), { ja: 1 });
  cena.classList.add("viva");
  if (calma) return;
  m.zera();
  /* Começa quando a semana está à vista. Ao sair da tela, volta ao início para a próxima visita. */
  new IntersectionObserver(e => { e.at(-1).intersectionRatio >= .5 && m.comeca(); }, { threshold: [0, .5] }).observe(cena.querySelector(".tqs"));
  new IntersectionObserver(e => { !e.at(-1).isIntersecting && m.vai && m.zera(); }).observe(cena);
};

if (cena) {
  const falha = () => cena.classList.remove("viva", "anda");
  if (!calma) cena.classList.add("anda");
  const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); monta().catch(falha); } }, { rootMargin: "900px 0px" });
  io.observe(cena); setTimeout(() => { if (cena.getBoundingClientRect().top < innerHeight && !cena.classList.contains("viva")) falha(); }, 9000);
}
