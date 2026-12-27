/* Seção do criador: a foto inteira de Edson e os sete agentes, que entram um a um.
   A foto não é alterada aqui. A máscara só diz onde a pessoa está, para sombra e profundidade. */
const cena = document.querySelector("#criador .crc"), foto = cena?.querySelector("img"), tela = cena?.querySelector("canvas"), fala = cena?.querySelector(".say");
const v = new URL(import.meta.url).search;
const lim = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)), suave = t => (t = lim(t)) * t * (3 - 2 * t);

/* Na ordem de entrada. x e y em fração da foto (base do agente), S em fração da altura, r a inclinação no apoio. */
const OMBRO = { esq: { x: .272, y: .478, S: .185, r: -.2 }, dir: { x: .7, y: .478, S: .185, r: .2 } };
const TIME = {
  Fatia: { x: .5, y: .978, S: .172, cor: "255,196,20", fala: "Aprendi a pesquisar." },
  Quadra: { lado: "esq", cor: "226,30,30", fala: "Aprendi a escrever." },
  Astro: { x: .3, y: .982, S: .165, cor: "140,60,230", fala: "Aprendi a criar." },
  Hexa: { lado: "dir", cor: "24,176,60", fala: "Aprendi a revisar." },
  Ponta: { x: .7, y: .982, S: .165, cor: "255,120,30", fala: "Aprendi a entregar." },
  Rolando: { x: .108, y: .978, S: .16, cor: "40,110,240", fala: "Aprendi a atender." },
  Pipa: { x: .892, y: .978, S: .16, cor: "40,42,60", fala: "Aprendi a animar." }
};
const NOMES = Object.keys(TIME), PASSO = 1.35, VOO = 1.05;

const monta = async () => {
  const mascara = new Image(); mascara.src = new URL("./criador-mascara.webp" + v, import.meta.url);
  const { World, pronto } = await import("./agents.js" + v);
  await Promise.all([pronto, foto.decode().catch(() => {}), mascara.decode()]);

  class Criador extends World {
    fit() {
      const w = this.w = this.cv.clientWidth || 500, h = this.h = this.cv.clientHeight || 625, k = this.k = Math.min(devicePixelRatio || 1, 2);
      this.cv.width = Math.round(w * k); this.cv.height = Math.round(h * k);
      this.c.setTransform(k, 0, 0, k, 0, 0);
      if (!this.e) {
        /* q: altura que falta para encostar (1 = fora da foto). */
        this.e = new Map(this.g.map(g => [g, { q: this.calm ? 0 : 1, vq: 0, r: 0, longe: 0, lado: TIME[g.name].lado }]));
        this.vez = 0; this.falta = 0; this.troca = 0;
      }
      this.g.forEach(g => { g.in = 1; });
      this.draw(0);
    }
    lugar(p) { return { x: this.w * p.x, y: this.h * p.y, S: this.h * p.S, r: p.r || 0 }; }

    diz(g, dura = 2.8) {
      if (!fala) return;
      fala.textContent = TIME[g.name].fala; this.vao_ = 0; fala.classList.remove("on"); void fala.offsetWidth; fala.classList.add("on");
      this.quem_ = g; this.cala = dura; this.balao();
      this.olha = { g, f: 1, ate: this.t + Math.min(dura, 1.6) };
    }
    /* A fala nunca cobre o rosto: no ombro, fica ao lado da cabeça ou, sem espaço, logo abaixo do agente. */
    balao() {
      const g = this.quem_, w = this.w; if (!g || !fala) return;
      const alto = !!this.e.get(g).lado, naEsq = g.x < w / 2, vao = alto ? w * (naEsq ? .37 : .33) - 14 : w - 20;
      if (this.vao_ != g.name + w) {
        this.vao_ = g.name + w; fala.style.whiteSpace = "nowrap"; fala.style.width = "max-content"; fala.style.maxWidth = "none";
      }
      const W = fala.offsetWidth, H = fala.offsetHeight, baixo = alto && W > vao;
      const a = alto && !baixo && !naEsq ? w * .67 + 4 : 8, b = alto && !baixo && naEsq ? w * .37 - W - 4 : w - W - 8;
      fala.style.left = lim(g.x - W / 2, Math.min(a, b), Math.max(a, b)) + "px";
      fala.style.top = (baixo ? g.y + 10 : Math.max(8, g.y - g.S * 1.02 - H - 6)) + "px";
    }

    /* Primeiro entram os sete, um por vez. Depois conversam, e os dois dos ombros trocam de lado. */
    roteiro(dt) {
      if (this.cala > 0 && (this.cala -= dt) <= 0) fala?.classList.remove("on");
      if ((this.falta -= dt) > 0 || this.troca) return;
      if (this.vez < NOMES.length) { this.e.get(this.acha(NOMES[this.vez++])).cai = 1; this.falta = this.vez < NOMES.length ? PASSO : 2.6; return; }
      const n = this.vez++ - NOMES.length;
      if (n % 4 == 3) { this.muda(); this.falta = 2.2; return; }
      const g = this.acha(NOMES[(n - Math.floor(n / 4)) % NOMES.length]);
      g.pula(g.S * .14); this.diz(g); this.falta = 3.4;
    }
    acha(n) { return this.g.find(g => g.name == n); }
    muda() {
      const o = this.g.filter(g => this.e.get(g).lado); if (this.troca || o.some(g => this.e.get(g).q > 0)) return;
      this.troca = .001; o.forEach(g => { const e = this.e.get(g); e.de = e.lado; e.lado = e.de == "esq" ? "dir" : "esq"; g.empurra(.9); });
      fala?.classList.remove("on"); this.cala = 0;
    }
    act(nome) {
      const g = this.acha(nome); if (!g || this.e.get(g).q > 0 || this.troca) return;
      if (!this.calm) g.pula(g.S * .14);
      this.diz(g);
      if (this.calm) setTimeout(() => fala?.classList.remove("on"), 3000);
      this.falta = 3.6;
    }

    poe(dt) {
      if (this.troca) this.troca += dt;
      const t = lim((this.troca - .16) / VOO), chegou = this.troca && t == 1;
      this.g.forEach(g => {
        const e = this.e.get(g), T = TIME[g.name], p = this.lugar(e.lado ? OMBRO[e.lado] : T);
        if (e.cai && e.q > 0 && dt) {
          e.vq += dt * 5; e.q -= e.vq * dt;
          if (e.q <= 0) { e.q = 0; g.empurra(1.15); this.diz(g, PASSO + .1); }
        }
        let { x, y, r } = p; e.longe = e.q * 4;
        if (this.troca && e.lado) {
          const o = this.lugar(OMBRO[e.de]), alto = g.name == "Quadra" ? .2 : .07;
          x = o.x + (p.x - o.x) * suave(t); y = o.y - 4 * this.h * alto * t * (1 - t); r = o.r + (p.r - o.r) * suave(t);
          e.longe = 14 * t * (1 - t);
          if (chegou) g.empurra(1.1);
        }
        Object.assign(g, { x, y: y - e.q * (y + p.S * .3), S: p.S }); e.r = r;
      });
      if (chegou) this.troca = 0;
    }

    /* Sombra e cor do agente sobre a pessoa. Só aparecem com o contato. */
    contato(g) {
      const e = this.e.get(g), a = Math.pow(1 - lim(e.longe), 3); if (a < .02) return;
      const s = this.ap ??= document.createElement("canvas"), x = s.getContext("2d"), k = this.k / 2;
      const R = g.S * .95, X = g.x - R, Y = g.y - g.S * .45 - R, cy = R + g.S * .45, cor = TIME[g.name].cor;
      s.width = s.height = Math.ceil(R * 2 * k); x.scale(k, k);
      const bola = (y, raio, ax, cor, A) => {
        const d = x.createRadialGradient(0, 0, 0, 0, 0, raio);
        d.addColorStop(0, `rgba(${cor},${A})`); d.addColorStop(.5, `rgba(${cor},${A * .45})`); d.addColorStop(1, `rgba(${cor},0)`);
        x.save(); x.translate(R, y); x.scale(1, ax); x.fillStyle = d; x.fillRect(-raio, -raio, raio * 2, raio * 2); x.restore();
      };
      bola(R + g.S * .1, R * .95, 1, cor, .22);
      bola(cy - g.S * .03, g.S * .56, .42, "6,8,18", .9);
      if (e.lado) { x.globalCompositeOperation = "destination-in"; x.drawImage(mascara, -X, -Y, this.w, this.h); }
      this.c.globalAlpha = a; this.c.drawImage(s, X, Y, R * 2, R * 2); this.c.globalAlpha = 1;
    }
    um(g, dt) {
      const e = this.e.get(g); if (e.q >= 1) return;
      this.contato(g);
      if (dt || !g.q) this.anda(g, dt || .001);
      const r = g.q.r; g.q.r += e.r; g.sem = 1; g.solto = 1;
      g.pinta(this.c, this.k); g.q.r = r; this.c.globalAlpha = 1;
    }
    draw(i = 0) {
      if (!this.e) return;
      const c = this.c, w = this.w, h = this.h;
      if (i && !this.calm) this.roteiro(i);
      this.poe(i);
      /* Sem ninguém falando, eles olham para o rosto de Edson. */
      if (!this.olha || this.t > this.olha.ate) this.olha = { g: { x: w * .525, y: h * .28, S: 0 }, f: this.t % 9 < 5 ? 1 : 0, ate: this.t + .4 };
      c.clearRect(0, 0, w, h); c.globalAlpha = 1;
      const alto = this.g.filter(g => this.e.get(g).lado), chao = this.g.filter(g => !this.e.get(g).lado);
      alto.sort((a, b) => (a.name == "Quadra") - (b.name == "Quadra")).forEach(g => this.um(g, i));
      /* Os dos ombros ficam sempre atrás da cabeça, parados ou no salto. Assim a ordem nunca muda no meio do movimento. */
      const n = this.cab ??= document.createElement("canvas");
      if (n.width != tela.width || n.height != tela.height) {
        n.width = tela.width; n.height = tela.height; const x = n.getContext("2d");
        x.drawImage(mascara, 0, 0, n.width, n.height);
        const d = x.createLinearGradient(0, n.height * .4, 0, n.height * .445); d.addColorStop(0, "#000"); d.addColorStop(1, "#0000");
        x.globalCompositeOperation = "destination-in"; x.fillStyle = d; x.fillRect(0, 0, n.width, n.height);
      }
      c.globalCompositeOperation = "destination-out"; c.drawImage(n, 0, 0, w, h); c.globalCompositeOperation = "source-over";
      chao.forEach(g => this.um(g, i));
      if (fala?.classList.contains("on")) this.balao();
    }
  }
  window.gbCriador = new Criador(tela, NOMES, { ja: 1 });
};

if (cena) {
  const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); monta().catch(() => {}); } }, { threshold: .25 });
  io.observe(cena);
}
