// Regras do jogo: física, ações, computador e placar. Não desenha nada.
// Unidades: metros e segundos. Rede em x=0. Lado 0 = esquerda, lado 1 = direita.

pub const HALF: f32 = 8.0;
pub const NET: f32 = 2.43;
pub const GB: f32 = 9.8; // gravidade da bola
pub const GP: f32 = 20.0; // gravidade do jogador
pub const BR: f32 = 0.17;
pub const HAND: f32 = 2.35; // altura da mão, em pé

pub const PONTA: usize = 0;
pub const LEVANTADOR: usize = 1;
pub const CENTRAL: usize = 2;

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Act { Free, Recv, Dive, Down, Jump, Swing, Tip, Block, Set, Hold }

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Phase { Serve, Rally, Point, Over }

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Mode { Match, Train, Demo }

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Ev { Spike(bool), Tip, Serve, Pass(bool), Set, Quick, Dive, Stuff, Touch, Tool, Shank, Net, Floor, Out, Point(usize), Over(usize) }

#[derive(Clone, Copy, Default)]
pub struct Btn { pub p: bool, pub h: bool, pub r: bool }
#[derive(Clone, Copy, Default)]
pub struct Input { pub mx: f32, pub a: Btn, pub b: Btn, pub c: Btn, pub d: Btn }

/// Ajustes do Laboratório. Mecânica nova: ponha o valor aqui e use em `World`.
#[derive(Clone, Copy)]
pub struct Params { pub speed: f32, pub jump: f32, pub force: f32, pub window: f32, pub gravity: f32, pub assist: bool, pub diff: usize, pub goal: u32 }
impl Default for Params {
    fn default() -> Self { Params { speed: 1.0, jump: 1.0, force: 1.0, window: 1.0, gravity: 1.0, assist: true, diff: 0, goal: 11 } }
}

#[derive(Clone, Copy)]
pub struct Stats { pub power: f32, pub jump: f32, pub speed: f32, pub def: f32 }

#[derive(Clone, Copy)]
pub struct Player {
    pub side: usize, pub role: usize, pub st: Stats,
    pub x: f32, pub y: f32, pub vx: f32, pub vy: f32,
    pub act: Act, pub t: f32, pub guard: f32, pub done: bool, pub ddir: f32,
}
impl Player { pub fn dir(&self) -> f32 { if self.side == 0 { 1.0 } else { -1.0 } }
    pub fn ground(&self) -> bool { self.y <= 0.0 && self.vy <= 0.0 }
    pub fn vmax(&self) -> f32 { 4.4 + 2.2 * self.st.speed }
    /// distância até a rede
    pub fn l(&self) -> f32 { -self.x * self.dir() } }

#[derive(Clone, Copy, Default)]
pub struct Ball { pub x: f32, pub y: f32, pub vx: f32, pub vy: f32, pub rot: f32, pub hot: bool }

#[derive(Clone, Copy)]
pub struct Plan { pub who: usize, pub quick: bool }

pub struct World {
    pub p: [Player; 6], pub b: Ball, pub prm: Params, pub mode: Mode,
    pub human: Option<usize>, pub phase: Phase, pub t: f32,
    pub score: [u32; 2], pub server: usize, pub turn: [usize; 2], pub serving: bool,
    pub charge: f32, charging: bool,
    pub poss: usize, pub touches: u32, pub last_p: Option<usize>, pub last_side: usize,
    pub plan: Option<Plan>, pub chaser: [Option<usize>; 2],
    pub ev: Vec<(Ev, f32, f32)>, pub winner: usize, pub hits: u32,
    ver: u32, since: f32, blk: bool, lead: f32, letgo: bool, tipit: bool, aim: f32, misread: f32, seed: u32,
}

pub fn dir(s: usize) -> f32 { if s == 0 { 1.0 } else { -1.0 } }

impl World {
    pub fn new(mode: Mode, human: Option<usize>, prm: Params, seed: u32) -> World {
        let base = |s: usize, r: usize| {
            let k = if s == 1 { [-0.14, 0.02, 0.18][prm.diff.min(2)] } else { 0.0 };
            let v = [[0.75, 0.65, 0.6, 0.55], [0.45, 0.5, 0.75, 0.65], [0.6, 0.85, 0.5, 0.6]][r];
            Stats { power: v[0] + k, jump: v[1] + k, speed: v[2] + k, def: v[3] + k }
        };
        let mk = |i: usize| { let s = i / 3; let r = i % 3;
            Player { side: s, role: r, st: base(s, r), x: -dir(s) * [5.6, 1.8, 3.6][r], y: 0.0, vx: 0.0, vy: 0.0, act: Act::Free, t: 0.0, guard: 100.0, done: false, ddir: 1.0 } };
        let mut w = World { p: [mk(0), mk(1), mk(2), mk(3), mk(4), mk(5)], b: Ball::default(), prm, mode, human,
            phase: Phase::Serve, t: 0.0, score: [0, 0], server: 0, turn: [0, 0], serving: false, charge: 0.0, charging: false,
            poss: 0, touches: 0, last_p: None, last_side: 0, plan: None, chaser: [None, None], ev: vec![], winner: 0, hits: 0,
            ver: 0, since: 0.0, blk: false, lead: 0.1, letgo: false, tipit: false, aim: 0.0, misread: 0.0, seed: seed | 1 };
        if let Some(h) = human { w.turn[0] = h; }
        w.start_serve(0);
        w
    }
    pub fn rnd(&mut self, a: f32, b: f32) -> f32 {
        self.seed ^= self.seed << 13; self.seed ^= self.seed >> 17; self.seed ^= self.seed << 5;
        a + (b - a) * ((self.seed >> 8) as f32 / 16777216.0)
    }
    fn g(&self) -> f32 { GB * self.prm.gravity }
    fn emit(&mut self, e: Ev) { let (x, y) = (self.b.x, self.b.y); self.ev.push((e, x, y)); }

    fn start_serve(&mut self, side: usize) {
        self.t = 0.0; self.serving = false; self.charge = 0.0; self.charging = false; self.plan = None; self.chaser = [None, None];
        self.touches = 0; self.last_p = None; self.last_side = side; self.poss = side;
        for p in self.p.iter_mut() { p.act = Act::Free; p.t = 0.0; p.guard = (p.guard + 25.0).min(100.0); p.done = false; }
        if self.mode == Mode::Train {
            // treino: um passe alto cai no levantador, sem parar
            self.phase = Phase::Rally; self.poss = 0; self.touches = 1;
            self.b = Ball { x: -7.0, y: 1.0, ..Default::default() };
            self.lob(-1.7, 2.3, 4.6); self.touched(None); return;
        }
        self.phase = Phase::Serve;
        self.server = side * 3 + self.turn[side] % 3;
        self.p[self.server].act = Act::Hold;
    }

    // ---------- trajetória ----------
    /// Tempo e x em que a bola desce até a altura h.
    pub fn when(&self, h: f32) -> Option<(f32, f32)> {
        let g = self.g(); let d = self.b.vy * self.b.vy + 2.0 * g * (self.b.y - h);
        if d < 0.0 { return None; }
        let t = (self.b.vy + d.sqrt()) / g;
        if t < 0.0 { None } else { Some((t, self.b.x + self.b.vx * t)) }
    }
    fn lob(&mut self, tx: f32, ty: f32, apex: f32) {
        let g = self.g(); let a = apex.max(self.b.y + 0.25).max(ty + 0.2);
        let vy = (2.0 * g * (a - self.b.y)).sqrt();
        let t = vy / g + (2.0 * (a - ty) / g).sqrt();
        self.b.vx = (tx - self.b.x) / t; self.b.vy = vy; self.b.hot = false;
    }
    fn touched(&mut self, who: Option<usize>) {
        self.last_p = who; if let Some(i) = who { self.last_side = self.p[i].side; }
        self.ver += 1; self.since = 0.0; self.blk = false; self.choose();
    }

    // ---------- contatos ----------
    fn hand(&self, i: usize) -> (f32, f32) { let p = &self.p[i]; (p.x + p.dir() * 0.35, p.y + HAND) }
    fn can(&self, i: usize) -> bool {
        self.phase == Phase::Rally && if self.serving { i == self.server && self.t > 0.12 } else { self.poss == self.p[i].side && self.touches < 3 && self.last_p != Some(i) }
    }
    fn spike(&mut self, i: usize, q: f32, mx: f32) {
        let d = self.p[i].dir(); let pw = self.p[i].st.power; let was_serve = self.serving;
        let perfect = q > 0.62;
        let mut sp = (12.5 + 7.0 * pw) * self.prm.force * (0.74 + 0.26 * q) * if perfect { 1.08 } else { 1.0 };
        let f = mx * d;
        let mut l = if f > 0.35 { 7.1 } else if f < -0.35 { 3.4 } else { 5.4 };
        l += self.rnd(-1.0, 1.0) * (1.0 - q) * 1.1;
        let g = self.g();
        // procura um caminho que passe por cima da rede
        for _ in 0..40 {
            let dx = d * l - self.b.x; let t = dx.abs() / sp;
            self.b.vx = dx / t; self.b.vy = (BR - self.b.y) / t + 0.5 * g * t;
            if self.b.x * d >= 0.0 { break; }
            let tn = -self.b.x / self.b.vx; let yn = self.b.y + self.b.vy * tn - 0.5 * g * tn * tn;
            if yn > NET + BR + 0.04 { break; }
            if l < 7.4 { l += 0.25 } else { sp *= 0.94 }
        }
        self.b.vy += self.rnd(-0.9, 0.7) * (1.0 - q).powi(2);
        self.b.hot = true; self.touches = 3; self.serving = false; self.plan = None;
        if self.mode == Mode::Train && Some(i) == self.human { self.hits += 1; }
        self.emit(if was_serve { Ev::Serve } else { Ev::Spike(perfect) });
        self.touched(Some(i));
    }
    fn tip(&mut self, i: usize, mx: f32) {
        let d = self.p[i].dir(); let l = if mx * d > 0.35 { 5.0 } else { 2.3 };
        let a = self.b.y + 0.55; self.lob(d * l, 0.2, a);
        self.touches = 3; self.serving = false; self.plan = None; self.emit(Ev::Tip); self.touched(Some(i));
    }
    /// Contato no chão: vira passe, levantamento ou bola devolvida, conforme o toque.
    fn ground_touch(&mut self, i: usize, q: f32, mx: f32) {
        let d = self.p[i].dir(); let v = self.b.vx.hypot(self.b.vy); let dive = self.p[i].act == Act::Dive;
        self.touches += 1;
        if self.touches == 3 {
            let l = self.rnd(4.0, 6.8); self.lob(d * l, 0.2, 5.0); self.plan = None; self.emit(Ev::Pass(false)); self.touched(Some(i)); return;
        }
        if self.touches == 2 { self.toss(i, mx, dive); return; }
        let perfect = q > 0.7 && !dive;
        if v > 10.5 && !perfect && !dive {
            let dmg = (v - 8.0) * 6.5 * (1.25 - self.p[i].st.def) * (1.1 - q);
            self.p[i].guard -= dmg;
            if self.p[i].guard <= 0.0 {
                self.p[i].guard = 45.0;
                self.b.vx = -d * self.rnd(0.5, 6.5); self.b.vy = self.rnd(3.5, 6.5); self.b.hot = false;
                self.emit(Ev::Shank); self.touched(Some(i)); return;
            }
        }
        let e = if perfect { 0.1 } else { ((1.0 - q) * 1.3 + if dive { 0.6 } else { 0.0 }) * (v / 14.0).min(1.3) };
        let l = (1.7 + self.rnd(-0.6, 1.4) * e).max(0.6); let ap = 4.7 + self.rnd(-0.8, 0.3) * e;
        self.lob(-d * l, 2.3, ap);
        self.emit(Ev::Pass(perfect)); self.touched(Some(i));
    }
    fn toss(&mut self, i: usize, mx: f32, rough: bool) {
        let s = self.p[i].side; let d = dir(s); let hum = self.human.filter(|h| *h != i && self.p[*h].side == s);
        if self.p[i].act != Act::Dive { self.p[i].act = Act::Set; self.p[i].t = 0.0; }
        // bola rápida: quem já saltou perto da rede recebe na mão
        if let Some(h) = hum {
            let p = self.p[h];
            if !rough && !p.ground() && p.act == Act::Jump && p.l() < 3.4 && p.vy > -1.5 {
                let t = 0.2; let tx = p.x + p.vx * t + d * 0.35; let ty = p.y + p.vy * t - 0.5 * GP * t * t + HAND + 0.05;
                self.b.vx = (tx - self.b.x) / t; self.b.vy = (ty - self.b.y) / t + 0.5 * self.g() * t; self.b.hot = false;
                self.plan = Some(Plan { who: h, quick: true }); self.emit(Ev::Quick); self.touched(Some(i)); return;
            }
        }
        let a = s * 3 + PONTA; let c = s * 3 + CENTRAL;
        let mut who = if self.rnd(0.0, 1.0) < 0.66 { a } else { c };
        if let Some(h) = hum { if self.rnd(0.0, 1.0) < 0.78 { who = h; } }
        if Some(i) == self.human { who = if mx * d > 0.35 { c } else { a }; }
        if self.mode == Mode::Train { if let Some(h) = hum { who = h; } }
        if who == i { who = if i == a { c } else { a }; }
        let quick = who == c && !rough && Some(who) != self.human;
        let e = if rough { 1.0 } else { 0.18 };
        let l = if quick { 1.1 } else { 1.6 } + self.rnd(-0.6, 1.0) * e;
        let ap = if quick { 4.1 } else { 5.5 };
        self.lob(-d * l.max(0.6), 3.3, ap);
        self.plan = Some(Plan { who, quick }); self.emit(Ev::Set); self.touched(Some(i));
    }
    fn try_block(&mut self, i: usize) {
        let p = self.p[i]; let d = p.dir();
        if p.act != Act::Block || p.ground() || p.done || self.serving || self.b.vx * d >= 0.0 || self.last_side == p.side || p.l() > 1.2 { return; }
        if (self.b.x - (p.x + d * 0.2)).abs() > 0.32 || self.b.y > p.y + 2.72 || self.b.y < p.y + 1.55 { return; }
        self.p[i].done = true;
        let v = self.b.vx.hypot(self.b.vy); let tm = 1.0 - (p.vy.abs() / 7.0).min(1.0);
        let s = 0.42 + 0.55 * p.st.jump * tm - 0.35 * (v / 20.0) + self.rnd(-0.28, 0.28);
        self.b.hot = false; self.plan = None;
        if s > 0.5 {
            self.b.vx = d * self.rnd(4.5, 7.5); self.b.vy = self.rnd(-2.5, 0.0); self.b.y = self.b.y.max(NET + 0.4); self.b.x = d * 0.05;
            self.poss = 1 - p.side; self.touches = 0; self.b.hot = true; self.emit(Ev::Stuff);
        } else if s > 0.18 {
            self.b.vx = -d * self.rnd(1.5, 3.8); self.b.vy = self.rnd(4.0, 6.5); self.poss = p.side; self.touches = 0; self.emit(Ev::Touch);
        } else {
            self.b.vx *= 0.75; self.b.vy = self.rnd(1.5, 4.0); self.poss = p.side; self.touches = 0; self.emit(Ev::Tool);
        }
        self.last_side = p.side; self.touched(None); self.last_side = p.side;
    }

    // ---------- computador ----------
    fn choose(&mut self) {
        self.lead = self.rnd(0.06, 0.24); self.tipit = self.rnd(0.0, 1.0) < 0.13; self.aim = self.rnd(-1.0, 1.0);
        self.letgo = self.rnd(0.0, 1.0) < 0.8;
        // leitura da defesa: contra ataque forte o computador às vezes vai para o lugar errado
        if self.touches >= 3 || self.b.hot {
            let sp = self.b.vx.hypot(self.b.vy); let def = 1 - self.last_side;
            let lvl = if def == 1 || self.mode == Mode::Demo { self.prm.diff.min(2) } else { 1 };
            let mut read = [0.28, 0.38, 0.50][lvl] - (sp - 15.0).max(-4.0) * 0.025;
            if self.b.y > 1.0 && !self.b.hot { read = if sp < 6.5 { 0.62 } else { 0.97 }; }
            self.misread = if self.rnd(0.0, 1.0) < read { 0.0 } else { self.rnd(1.3, 2.6) * if self.rnd(0.0, 1.0) < 0.5 { -1.0 } else { 1.0 } };
        } else if self.touches > 0 { self.misread = 0.0; }
        for s in 0..2 {
            self.chaser[s] = None;
            let Some((_, lx)) = self.when(0.9) else { continue };
            if self.poss == s && self.touches >= 3 { continue; }
            if lx * dir(s) > 0.0 && self.poss != s { continue; }
            let tc = if self.poss == s { self.touches } else { 0 };
            let mut best = (99.0, None);
            for i in s * 3..s * 3 + 3 {
                if self.last_p == Some(i) { continue; }
                let p = self.p[i];
                let mut c = (p.x - lx).abs() + if p.ground() { 0.0 } else { 1.5 };
                if tc == 0 && p.role == LEVANTADOR { c += 1.4; }
                if tc == 1 && p.role == LEVANTADOR { c -= 20.0; }
                if tc == 2 { if let Some(pl) = self.plan { if pl.who == i { c -= 20.0; } } }
                if Some(i) == self.human && tc == 0 { c += 1.0; if (p.x - lx).abs() < 1.3 { c -= 3.0; } }
                if Some(i) == self.human && tc == 1 && p.role != LEVANTADOR { c += 6.0; }
                if c < best.0 { best = (c, Some(i)); }
            }
            self.chaser[s] = best.1;
        }
    }
    fn vj(&self, i: usize) -> f32 { (2.0 * GP * (0.72 + 0.5 * self.p[i].st.jump) * self.prm.jump).sqrt() }
    /// altura da mão no ponto mais alto do salto
    pub fn top(&self, i: usize) -> f32 { HAND + self.vj(i).powi(2) / (2.0 * GP) - 0.06 }

    fn ai(&mut self, i: usize) -> Input {
        let mut o = Input::default(); let p = self.p[i]; let s = p.side; let d = p.dir();
        if self.mode == Mode::Train && s == 1 { return o; }
        let lvl = if s == 1 || self.mode == Mode::Demo { self.prm.diff.min(2) } else { 1 };
        if self.phase == Phase::Serve { if i == self.server { return o; } }
        if self.phase != Phase::Rally && self.phase != Phase::Serve { return o; }
        if self.serving && i == self.server { return o; }
        let mut goal;
        let theirs = self.poss != s;
        let attack = self.poss == s && self.touches >= 1 && self.touches < 3 && !self.serving;
        goal = if attack { [3.7, 1.7, 2.6][p.role] } else if theirs && self.touches >= 1 && !self.serving { [5.7, 3.4, 0.55][p.role] } else { [5.8, 1.8, 3.9][p.role] };
        let react = [0.30, 0.20, 0.11][lvl];
        // vigia: humano não foi na bola
        let mut mine = self.chaser[s] == Some(i);
        if !mine { if let (Some(h), Some(c)) = (self.human, self.chaser[s]) { if h == c && self.touches > 0 && self.poss == s && self.last_p != Some(i) {
            if let Some((t, x)) = self.when(0.9) { let hp = self.p[h];
                if t < 0.45 && hp.ground() && (hp.x - x).abs() > 1.2 && (p.x - x).abs() < 2.4 { mine = true; } } } } }
        if mine && self.phase == Phase::Rally && !self.serving && (self.since > react || !self.b.hot) {
            let tc = if self.poss == s { self.touches } else { 0 };
            if tc == 2 && self.plan.map_or(false, |k| k.who == i) && p.act != Act::Recv {
                let top = self.top(i) - 0.05; let tup = self.vj(i) / GP;
                if !p.ground() {
                    let (hx, hy) = self.hand(i); let r = (self.b.x - hx).hypot(self.b.y - hy);
                    if (p.act == Act::Jump || p.act == Act::Block) && (r < 0.42 || (r < 0.8 && self.b.y < hy)) {
                        o.mx = self.aim.signum() * d * if self.aim.abs() > 0.35 { 1.0 } else { 0.0 };
                        if self.tipit { o.c.p = true } else { o.a.p = true }
                    }
                    return o;
                }
                if let Some((t, x)) = self.when(top) {
                    let tx = x - d * 0.35; let dist = (tx - p.x).abs(); let need = tup + (dist - p.vmax() * tup).max(0.0) / p.vmax() + 0.12;
                    if t < tup + 0.03 && t > tup * 0.45 && dist < p.vmax() * tup + 0.5 { o.a.p = true; o.mx = (tx - p.x).signum(); return o; }
                    if t < need { goal = -tx * d; } else { goal = (-tx * d) + 1.9; }
                    if t > tup * 0.45 { o.mx = steer(p.x, -d * goal); return o; }
                }
            }
            let h = if tc == 1 { 2.15 } else { 0.95 };
            let at = self.when(h).or(self.when(0.5));
            if let Some((t, x)) = at {
                if tc == 0 && theirs_out(self.when(BR), d) && self.letgo && self.last_side != s { return o; }
                let miss = if tc == 0 { self.misread } else { 0.0 };
                let tx = x - d * 0.2 + miss; let dist = (tx - p.x).abs();
                goal = -tx * d;
                if miss != 0.0 { if t < 0.12 && (x - p.x).abs() < 1.3 { o.b.p = true; o.mx = (x - p.x).signum(); return o; } o.mx = steer(p.x, -d * goal); return o; }
                if t < 0.3 && dist > 0.75 && dist < 2.3 && dist > p.vmax() * t + 0.5 { o.b.p = true; o.mx = (tx - p.x).signum(); return o; }
                if t < self.lead + 0.03 && dist < 0.8 { o.b.p = true; }
            }
        } else if theirs && p.role == CENTRAL && self.touches == 2 && !self.serving {
            // bloqueio
            if let Some(pl) = self.plan { if !self.blk { let top = self.top(pl.who);
                if let Some((t, _)) = self.when(top) { if t < 0.2 + self.lead * 0.5 && p.l() < 1.1 {
                    self.blk = true; let r = self.rnd(0.0, 1.0); if r < [0.25, 0.42, 0.58][lvl] { o.d.p = true; o.d.h = true; return o; } } } } }
        }
        o.d.h = p.act == Act::Block;
        o.mx = steer(p.x, -d * goal);
        o
    }

    // ---------- ações ----------
    fn control(&mut self, i: usize, inp: Input, dt: f32) {
        let hum = Some(i) == self.human; let w = self.prm.window; let vj = self.vj(i);
        let d = self.p[i].dir();
        self.p[i].t += dt;
        let t = self.p[i].t; let gr = self.p[i].ground();
        match self.p[i].act {
            Act::Recv if t > 0.45 * w => self.p[i].act = Act::Free,
            Act::Set if t > 0.35 => self.p[i].act = Act::Free,
            Act::Dive if t > 0.42 => { self.p[i].act = Act::Down; self.p[i].t = 0.0; }
            Act::Down if t > 0.4 => self.p[i].act = Act::Free,
            Act::Jump | Act::Swing | Act::Tip | Act::Block if gr => { self.p[i].act = Act::Free; self.p[i].t = 0.0; }
            _ => {}
        }
        let act = self.p[i].act; let vm = self.p[i].vmax();
        let serve_lock = self.phase == Phase::Serve || (self.serving && self.t < 0.05);
        // andar
        let want = match act { Act::Free => inp.mx * vm, Act::Recv | Act::Set => inp.mx * vm * 0.25, Act::Dive => self.p[i].ddir * 6.6 * (1.0 - t), Act::Down | Act::Hold => 0.0,
            _ => self.p[i].vx + inp.mx * 1.2 * dt * 8.0 };
        if gr { let k = (dt * 14.0).min(1.0); self.p[i].vx += (want - self.p[i].vx) * k; } else { self.p[i].vx = want.clamp(-6.5, 6.5); }
        // botões
        if act == Act::Free && gr && !(serve_lock && i == self.server) {
            if inp.a.p || inp.d.p {
                let run = (self.p[i].vx.abs() / vm).min(1.0);
                self.p[i].vy = vj * (0.97 + 0.03 * run); self.p[i].y = 0.001; self.p[i].t = 0.0; self.p[i].done = false;
                self.p[i].act = if inp.a.p { Act::Jump } else { Act::Block };
                if inp.d.p { self.p[i].vx *= 0.3; }
                // ajuda: corrige a corrida para encontrar a bola no alto
                if inp.a.p && (!hum || self.prm.assist) && self.can_after(i) { let h = self.top(i) - 0.05;
                    if let Some((tt, x)) = self.when(h) { let tup = vj / GP;
                        if tt < tup * 1.75 { self.p[i].vx = ((x - d * 0.35 - self.p[i].x) / tt.max(0.12)).clamp(-6.0, 6.0); } } }
            } else if inp.b.p {
                let c = self.when(0.8).map_or(0.0, |c| c.1); let far = (c - self.p[i].x).abs() > 0.95 + self.p[i].vx.abs() * 0.1;
                self.p[i].t = 0.0; self.p[i].done = false;
                if inp.mx.abs() > 0.5 && far && self.phase == Phase::Rally { self.p[i].act = Act::Dive; self.p[i].ddir = inp.mx.signum(); self.emit(Ev::Dive); } else { self.p[i].act = Act::Recv; }
            }
        } else if act == Act::Jump && !gr {
            if inp.a.p { self.p[i].act = Act::Swing; self.p[i].t = 0.0; self.p[i].done = false; }
            else if inp.c.p { self.p[i].act = Act::Tip; self.p[i].t = 0.0; self.p[i].done = false; }
        } else if act == Act::Block && !inp.d.h && self.p[i].vy > 2.2 { self.p[i].vy = 2.2; }
        // integrar
        let q = &mut self.p[i];
        q.x += q.vx * dt;
        if q.y > 0.0 || q.vy > 0.0 { q.vy -= GP * dt; q.y += q.vy * dt; if q.y <= 0.0 { q.y = 0.0; q.vy = 0.0; } }
        let l = q.l().clamp(0.38, 10.2); q.x = -d * l;
        // contatos
        let act = self.p[i].act; let t = self.p[i].t;
        if (act == Act::Swing || act == Act::Tip) && !self.p[i].done && t < 0.2 * w && self.can(i) {
            let (hx, hy) = self.hand(i); let r = (self.b.x - hx).hypot(self.b.y - hy); let lim = 0.82 * (0.7 + 0.3 * w);
            if r < lim {
                self.p[i].done = true; let k = (1.0 - r / lim) * (1.0 - t * 1.5);
                if act == Act::Tip { self.tip(i, inp.mx) } else { self.spike(i, (k * 1.25).clamp(0.0, 1.0), inp.mx) }
            }
        }
        if (act == Act::Recv || act == Act::Dive) && !self.serving && !self.p[i].done && self.can(i) {
            let p = self.p[i]; let bx = self.b.x - p.x; let by = self.b.y;
            let hit = if act == Act::Dive { (bx - p.ddir * 0.55).abs() < 0.85 && by < 1.0 }
                else { bx.abs() < 0.8 && by < if self.touches == 0 { 1.45 } else { 2.35 } && (self.b.vy < 1.0) };
            if hit { self.p[i].done = true;
                let tm = if t < 0.03 { 0.6 } else { 1.0 - ((t - 0.1).max(0.0) / (0.4 * w)).min(1.0) };
                let q = (tm * 0.75 + (1.0 - bx.abs() / 0.8).max(0.0) * 0.35).clamp(0.0, 1.0);
                self.ground_touch(i, q, inp.mx); }
        }
        self.try_block(i);
    }
    fn can_after(&self, i: usize) -> bool { self.phase == Phase::Rally && ((self.serving && i == self.server) || (self.poss == self.p[i].side && self.touches >= 1 && self.touches < 3 && self.last_p != Some(i))) }

    fn serve_step(&mut self, inp: Input, dt: f32) {
        let i = self.server; let s = self.p[i].side; let d = dir(s);
        let tx = -d * 8.5; self.p[i].act = Act::Hold; self.p[i].vx = 0.0;
        let dx = tx - self.p[i].x; self.p[i].x += dx * (dt * 6.0).min(1.0);
        self.b = Ball { x: self.p[i].x + d * 0.42, y: 1.15 + self.charge * 0.12, ..Default::default() };
        if self.t < 0.6 { return; }
        if Some(i) == self.human {
            if inp.a.p { self.charging = true; }
            if self.charging && inp.a.h { self.charge = (self.charge + dt * 1.1).min(1.0); }
            if self.charging && !inp.a.h { let c = self.charge; self.charging = false;
                if c < 0.22 { self.float_serve(i) } else {
                    self.phase = Phase::Rally; self.serving = true; self.t = 0.0; self.touches = 0; self.last_side = s; self.poss = s;
                    self.b.y = 1.7; self.b.vy = 6.2 + 2.2 * c; self.b.vx = d * (0.6 + 0.9 * c); self.p[i].act = Act::Free;
                } }
        } else if self.t > 1.5 {
            let lvl = if s == 1 { self.prm.diff } else { 1 }; let r = self.rnd(0.0, 1.0);
            if r < [0.2, 0.45, 0.75][lvl.min(2)] {
                self.phase = Phase::Rally; self.serving = true; self.b.y = 3.2; self.b.x += d * 0.6;
                self.p[i].y = 0.8; self.p[i].vy = 0.0; self.p[i].x += d * 0.6; self.p[i].act = Act::Swing; self.p[i].t = 0.0; self.p[i].done = true;
                let q = self.rnd(0.1, 0.7); let m = self.rnd(-1.0, 1.0) * 1.5; self.spike(i, q, m);
            } else { self.float_serve(i) }
        }
    }
    fn float_serve(&mut self, i: usize) {
        let d = self.p[i].dir(); self.phase = Phase::Rally; self.b.y = 2.4; self.p[i].act = Act::Swing; self.p[i].t = 0.0; self.p[i].done = true; self.p[i].y = 0.02;
        let l = self.rnd(3.6, 7.0); self.lob(d * l, 0.2, 4.0); self.touches = 3; self.poss = self.p[i].side; self.emit(Ev::Serve); self.touched(Some(i));
    }

    fn point(&mut self, w: usize) {
        if self.phase != Phase::Rally { return; }
        self.phase = Phase::Point; self.t = 0.0; self.winner = w; self.serving = false;
        if self.mode == Mode::Train { return; }
        self.score[w] += 1; self.emit(Ev::Point(w));
        if self.server / 3 != w { self.turn[w] += 1; }
        let (a, b) = (self.score[w], self.score[1 - w]);
        if a >= self.prm.goal && a >= b + 2 { self.phase = Phase::Over; self.emit(Ev::Over(w)); }
    }

    pub fn step(&mut self, dt: f32, human: Input) {
        self.t += dt; self.since += dt;
        for i in 0..6 {
            let inp = if Some(i) == self.human { human } else { self.ai(i) };
            if self.phase == Phase::Serve && i == self.server { self.p[i].t += dt; self.serve_step(inp, dt); } else { self.control(i, inp, dt); }
        }
        if self.phase == Phase::Serve { return; }
        // bola
        let g = self.g(); let ox = self.b.x;
        self.b.vy -= g * dt; self.b.x += self.b.vx * dt; self.b.y += self.b.vy * dt; self.b.rot += self.b.vx * dt * 1.6;
        if ox * self.b.x < 0.0 || (self.b.x == 0.0) {
            if self.b.y < NET + BR * 0.5 && self.b.y > 0.0 && self.phase == Phase::Rally {
                self.b.x = ox.signum() * 0.03; self.b.vx *= -0.16; self.b.vy *= 0.5; self.b.hot = false; self.emit(Ev::Net);
                self.ver += 1; if self.touches < 3 { self.choose(); }
            } else if self.phase == Phase::Rally {
                let s = if self.b.x < 0.0 { 0 } else { 1 };
                if s != self.poss { self.poss = s; self.touches = 0; self.last_p = None; self.plan = None; self.serving = false; let sn = self.since; self.choose(); self.since = sn; }
            }
        }
        if self.b.y < BR {
            let hard = self.b.vy < -2.0;
            if self.phase == Phase::Rally {
                let out = self.b.x.abs() > HALF + BR; let s = if self.b.x < 0.0 { 0 } else { 1 };
                self.emit(if out { Ev::Out } else { Ev::Floor });
                let w = if out { 1 - self.last_side } else { 1 - s };
                self.point(w);
            }
            self.b.y = BR; self.b.vy = -self.b.vy * 0.58; self.b.vx *= 0.7; self.b.hot = false;
            if !hard { self.b.vy = 0.0; }
        }
        if self.phase == Phase::Point && self.t > if self.mode == Mode::Train { 0.7 } else { 2.0 } { let w = self.winner; self.start_serve(w); }
    }
}
fn steer(x: f32, g: f32) -> f32 { let e = g - x; if e.abs() < 0.08 { 0.0 } else { (e * 3.0).clamp(-1.0, 1.0) } }
fn theirs_out(l: Option<(f32, f32)>, d: f32) -> bool { l.map_or(false, |(_, x)| -x * d > HALF + 0.3) }
