/* Seção do criador. Três bots e a foto de Edson: um no colo, um no ombro e um que espia por trás.
   A foto não se mexe nem é alterada aqui: sombra, cor refletida e movimento são dos bots. */
const cena = document.querySelector("#criador .crc"), foto = cena?.querySelector("img"), tela = cena?.querySelector("canvas"), fala = cena?.querySelector(".say");
const v = new URL(import.meta.url).search;
const lim = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)), suave = t => (t = lim(t)) * t * (3 - 2 * t);

/* Pontos em fração da foto: base do bot, tamanho em altura da foto e inclinação do corpo no apoio. */
const PONTOS = {
  colo: { x: .555, y: 1.035, S: .4, r: 0 },
  esq: { x: .262, y: .392, S: .215, r: -.2 },
  dir: { x: .735, y: .392, S: .215, r: .2 }
};
const COR = { Fatia: "255,196,20", Quadra: "226,30,30", Hexa: "24,176,60" };
const FALAS = { Fatia: "Aprendi a pesquisar.", Quadra: "Aprendi a escrever.", Hexa: "Aprendi a revisar." };

const monta = async () => {
  const { World, pronto } = await import("./agents.js" + v);
  await Promise.all([pronto, foto.decode().catch(() => {})]);

  class Criador extends World {
    fit() {
      const w = this.w = this.cv.clientWidth || 500, h = this.h = this.cv.clientHeight || 560, k = this.k = Math.min(devicePixelRatio || 1, 2);
      this.cv.width = Math.round(w * k); this.cv.height = Math.round(h * k);
      this.c.setTransform(k, 0, 0, k, 0, 0);
      const fw = foto.offsetWidth, fh = foto.offsetHeight;
      this.f = { x: (w - fw) / 2, y: h - fh, w: fw, h: fh };
      if (!this.e) {
        const [colo, ombro, espia] = this.g;
        this.colo = colo; this.ombro = ombro; this.espia = espia;
        /* q: quanto falta para encostar (1 = no alto); up: quanto o que espia já subiu. */
        this.e = new Map(this.g.map(g => [g, { q: 1, vq: 0, dx: 0, r: 0 }]));
        this.lado = "esq"; this.up = 0; this.sobe = 0; this.passo_ = 0; this.falta = 1.1;
        if (this.calm) { this.e.forEach(e => e.q = 0); this.up = this.sobe = 1; }
      }
      this.g.forEach(g => { g.in = 1; });
      this.draw(0);
    }
    ponto(n) { const p = PONTOS[n], f = this.f; return { x: f.x + f.w * p.x, y: f.y + f.h * p.y, S: f.h * p.S, r: p.r }; }

    diz(g) {
      if (!fala) return;
      fala.textContent = FALAS[g.name]; this.vao_ = 0; fala.classList.remove("on"); void fala.offsetWidth; fala.classList.add("on");
      this.quem_ = g; this.cala = 3.1; this.balao();
    }
    balao() {
      const g = this.quem_; if (!g || !fala) return;
      /* O balão nunca cobre o rosto: quem está no ombro fala no espaço ao lado da cabeça. */
      const f = this.f, esq = f.x + f.w * .37, dir = f.x + f.w * .73, meio = g == this.colo, naEsq = g.x < f.x + f.w / 2;
      const lado = (naEsq ? esq : this.w - dir) - 12, peito = !meio && lado < 120, vao = meio || peito ? this.w - 24 : lado;
      if (this.vao_ != vao + g.name) {
        this.vao_ = vao + g.name; fala.style.width = "max-content"; fala.style.maxWidth = vao + "px";
        const r = document.createRange(); r.selectNodeContents(fala);
        fala.style.width = Math.ceil(Math.max(...[...r.getClientRects()].map(b => b.width)) / (fala.getBoundingClientRect().width / fala.offsetWidth || 1) + 33) + "px";
      }
      const W = fala.offsetWidth, H = fala.offsetHeight, alto = meio ? .72 : .98;
      fala.style.left = (meio || peito ? lim(g.x - W / 2, 8, this.w - W - 8) : naEsq ? lim(g.x - W / 2, 6, Math.max(6, esq - W - 4)) : lim(g.x - W / 2, dir + 4, Math.max(dir + 4, this.w - W - 6))) + "px";
      /* No celular não há vão ao lado do rosto: a fala fica logo abaixo do bot, na camiseta. */
      fala.style.top = (peito ? g.y + g.S * .62 : Math.max(4, g.y - g.S * alto - H - 8)) + "px";
    }

    /* O roteiro se repete: colo fala, ombro cochicha, o terceiro espia, e o do ombro muda de lado. */
    roteiro(dt) {
      if (this.cala > 0 && (this.cala -= dt) <= 0) fala?.classList.remove("on");
      if ((this.falta -= dt) > 0 || this.salto) return;
      const n = this.passo_++ % 6;
      if (n == 0) { this.colo.pula(this.colo.S * .12); this.diz(this.colo); this.falta = 3.6; }
      if (n == 1) { this.cochicha = 1.9; this.diz(this.ombro); this.falta = 3.5; }
      if (n == 2) { this.sobe = 1; this.falta = .7; }
      if (n == 3) { this.diz(this.espia); this.olha = { g: this.espia, f: 1, ate: this.t + 2.2 }; this.falta = 3.4; }
      if (n == 4) { this.sobe = 0; this.falta = .9; }
      if (n == 5) { this.muda(); this.falta = 2.2; }
    }
    muda() {
      if (this.salto || this.up > .15) return;
      const de = this.lado; this.lado = de == "esq" ? "dir" : "esq";
      this.salto = { t: 0, de }; this.ombro.empurra(.9);
      this.olha = { g: this.ombro, f: 1, ate: this.t + 1.2 };
    }
    act(nome) {
      const g = this.g.find(o => o.name == nome); if (!g) return;
      if (!this.calm) g == this.ombro ? this.muda() : g.pula(g.S * .14);
      this.diz(g);
      if (this.calm) setTimeout(() => fala?.classList.remove("on"), 3000);
      this.falta = 3.6;
    }

    /* Posição de cada bot neste quadro. */
    poe(dt) {
      const [colo, ombro, espia] = this.g, f = this.f, E = g => this.e.get(g);
      this.g.forEach((g, i) => {
        const e = E(g);
        if (g == espia || !dt || e.q <= 0 || this.t < .15 + i * .32) return;
        e.vq += dt * 5.2; e.q -= e.vq * dt;
        if (e.q <= 0) { e.q = 0; g.empurra(1.15); }
      });
      let p = this.ponto("colo");
      Object.assign(colo, { x: p.x, y: p.y - E(colo).q * f.h * 1.35, S: p.S }); E(colo).r = 0;

      p = this.ponto(this.lado); let r = p.r, x = p.x, y = p.y - E(ombro).q * f.h * .9, longe = E(ombro).q * 3;
      if (this.salto) {
        const s = this.salto, o = this.ponto(s.de); s.t += dt;
        const t = lim((s.t - .18) / .95), u = suave(t);
        x = o.x + (p.x - o.x) * u; y = o.y - 4 * f.h * .3 * t * (1 - t);
        r = o.r + (p.r - o.r) * suave(t) + Math.sin(Math.PI * t) * .25 * Math.sign(p.x - o.x);
        longe = 12 * t * (1 - t); this.atras = t > .2 && t < .8;
        if (t == 1) { this.salto = null; ombro.empurra(1.15); }
      }
      const dentro = this.lado == "esq" ? 1 : -1;
      this.co = (this.co || 0) + ((this.cochicha > 0 ? 1 : 0) - (this.co || 0)) * Math.min(1, dt * 7);
      if (this.cochicha > 0) this.cochicha -= dt;
      x += dentro * this.co * ombro.S * .07; r += dentro * this.co * (.2 + .035 * Math.sin(this.t * 17));
      Object.assign(ombro, { x, y, S: p.S }); E(ombro).r = r; E(ombro).longe = longe;
      E(colo).longe = E(colo).q * 3;

      /* Quem espia sobe por trás do ombro livre. */
      this.up += ((this.sobe - this.up)) * Math.min(1, dt * (this.sobe ? 6.5 : 9));
      const l = this.lado == "esq" ? "dir" : "esq"; p = this.ponto(l);
      const S = p.S * 1.2;
      Object.assign(espia, { x: p.x + (l == "dir" ? 1 : -1) * S * .16, S, y: p.y + S * (1.12 - .86 * this.up) });
      E(espia).r = (l == "dir" ? 1 : -1) * .16 * this.up;
    }

    /* Sombra e cor do bot sobre a foto. Só aparecem com o contato. */
    contato(g) {
      const e = this.e.get(g), a = Math.pow(1 - lim(e.longe || 0), 3); if (a < .02) return;
      const s = this.ap ??= document.createElement("canvas"), x = s.getContext("2d"), k = this.k / 2, f = this.f;
      const R = g.S * .95, X = g.x - R, Y = g.y - g.S * .45 - R;
      s.width = s.height = Math.ceil(R * 2 * k); x.scale(k, k);
      const bola = (cx, cy, raio, ax, cor, A) => {
        const d = x.createRadialGradient(0, 0, 0, 0, 0, raio);
        d.addColorStop(0, `rgba(${cor},${A})`); d.addColorStop(.5, `rgba(${cor},${A * .45})`); d.addColorStop(1, `rgba(${cor},0)`);
        x.save(); x.translate(cx, cy); x.scale(1, ax); x.fillStyle = d; x.fillRect(-raio, -raio, raio * 2, raio * 2); x.restore();
      };
      const cy = R + g.S * .45;
      bola(R, R + g.S * .1, R * .95, 1, COR[g.name], .3);
      bola(R, cy - g.S * .03, g.S * .56, .42, "6,8,18", .9);
      x.globalCompositeOperation = "destination-in";
      x.drawImage(foto, f.x + this.dx_ - X, f.y - Y, f.w, f.h);
      this.c.globalAlpha = a; this.c.drawImage(s, X, Y, R * 2, R * 2); this.c.globalAlpha = 1;
    }
    um(g, dt) {
      const e = this.e.get(g);
      if (dt || !g.q) this.anda(g, dt || .001);
      const r = g.q.r; g.q.r += e.r; g.sem = 1; g.solto = 1;
      g.pinta(this.c, this.k); g.q.r = r;
    }
    draw(i = 0) {
      if (!this.e) return;
      const c = this.c, f = this.f;
      if (this.ptr[2] && (this.solta -= i) < 0) this.ptr[2] = 0;
      const alvo = this.ptr[2] && !this.calm ? lim((this.ptr[0] / this.w - .5) * -10, -5, 5) : 0;
      this.dx_ = (this.dx_ || 0) + (alvo - (this.dx_ || 0)) * Math.min(1, i * 4);
      foto.style.setProperty("--px", this.dx_.toFixed(2) + "px");
      if (i && !this.calm) this.roteiro(i);
      this.poe(i);
      /* Sem ninguém falando, eles olham para o rosto de Edson. */
      if (!this.olha || this.t > this.olha.ate) this.olha = { g: { x: f.x + f.w * .54, y: f.y + f.h * .2, S: 0 }, f: this.t % 9 < 5 ? 1 : 0, ate: this.t + .4 };
      c.clearRect(0, 0, this.w, this.h); c.globalAlpha = 1;
      /* No salto, o bot do ombro passa por trás da cabeça. */
      const passa = this.salto && this.atras;
      this.g.forEach(g => { g.x += this.dx_; });
      if (this.up > .01 || passa) {
        if (this.up > .01) this.um(this.espia, i);
        if (passa) this.um(this.ombro, i);
        c.globalAlpha = 1; c.globalCompositeOperation = "destination-out";
        c.drawImage(foto, f.x + this.dx_, f.y, f.w, f.h);
        c.globalCompositeOperation = "source-over";
      }
      for (const g of passa ? [this.colo] : [this.ombro, this.colo]) { this.contato(g); this.um(g, i); c.globalAlpha = 1; }
      if (fala?.classList.contains("on")) this.balao();
    }
  }
  window.gbCriador = new Criador(tela, ["Fatia", "Quadra", "Hexa"], { ja: 1 });
};

if (cena) {
  const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); monta().catch(() => {}); } }, { threshold: .25 });
  io.observe(cena);
}
