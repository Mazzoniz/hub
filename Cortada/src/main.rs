// Cortada — vôlei 3 contra 3 para celular. Telas, botões e laço principal.
mod draw;
mod sim;
use draw::*;
use macroquad::prelude::*;
use sim::*;

extern "C" { fn sfx(id: i32, vol: f32); }
fn snd(id: i32, v: f32) { unsafe { sfx(id, v) } }

fn conf() -> Conf { Conf { window_title: "Cortada".into(), high_dpi: true, sample_count: 4, ..Default::default() } }

#[derive(PartialEq, Clone, Copy)]
enum Scr { Menu, Lab, Play, Pause }
struct Ptr { id: u64, p: Vec2, start: Vec2, new: bool, up: bool }
struct Fx { x: f32, y: f32, t: f32, k: u8, c: Color, a: f32 }
struct Msg { s: String, t: f32, c: Color, big: bool }

struct App { f1: Font, f2: Font, ptr: Vec<Ptr>, old: Vec<(u64, Vec2)>, u: f32, w: f32, h: f32 }
impl App {
    fn text(&self, s: &str, x: f32, y: f32, size: f32, c: Color, al: f32, title: bool) {
        let f = if title { &self.f1 } else { &self.f2 }; let fs = (size * self.u) as u16;
        let m = measure_text(s, Some(f), fs, 1.0);
        draw_text_ex(s, x - m.width * al, y, TextParams { font: Some(f), font_size: fs, color: c, ..Default::default() });
    }
    fn stext(&self, s: &str, x: f32, y: f32, size: f32, c: Color, al: f32) { let o = size * self.u * 0.06; for (a, b) in [(-o, 0.0), (o, 0.0), (0.0, -o), (0.0, o), (o, o * 1.8), (0.0, o * 1.8)] { self.text(s, x + a, y + b, size, hex(INK), al, true); } self.text(s, x, y, size, c, al, true); }
    fn tap(&self, x: f32, y: f32, w: f32, h: f32) -> bool { self.ptr.iter().any(|p| p.up && p.p.x > x && p.p.x < x + w && p.p.y > y && p.p.y < y + h && p.start.x > x && p.start.x < x + w && p.start.y > y && p.start.y < y + h) }
    fn slab(&self, x: f32, y: f32, w: f32, h: f32, c: Color) { let k = h * 0.22; let a = [vec2(x + k, y), vec2(x + w, y), vec2(x + w - k, y + h), vec2(x, y + h)]; draw_triangle(a[0], a[1], a[2], c); draw_triangle(a[0], a[2], a[3], c); }
    fn button(&self, s: &str, x: f32, y: f32, w: f32, h: f32, on: bool, size: f32) -> bool {
        let e = self.u * 0.5; self.slab(x - e, y - e, w + e * 2.0, h + e * 2.0, hex(INK)); self.slab(x, y, w, h, hex(if on { 0xffd27a } else { 0x573063 }));
        self.text(s, x + w / 2.0, y + h * 0.5 + size * self.u * 0.33, size, hex(if on { INK } else { 0xfff6e6 }), 0.5, true);
        let t = self.tap(x, y, w, h); if t { snd(7, 0.5); } t
    }
    fn poll(&mut self) {
        let dpi = screen_dpi_scale(); let mut now: Vec<(u64, Vec2, bool)> = touches().iter().filter(|t| t.phase != TouchPhase::Cancelled).map(|t| (t.id, t.position / dpi, t.phase == TouchPhase::Ended)).collect();
        if now.is_empty() && self.ptr.iter().all(|p| p.id == 9999 || p.up) { let m = mouse_position(); let m = vec2(m.0, m.1); if is_mouse_button_down(MouseButton::Left) { now.push((9999, m, false)); } else if is_mouse_button_released(MouseButton::Left) { now.push((9999, m, true)); } }
        let old = std::mem::take(&mut self.old); let mut v = vec![];
        for (id, p, up) in now { let st = old.iter().find(|o| o.0 == id).map(|o| o.1); v.push(Ptr { id, p, start: st.unwrap_or(p), new: st.is_none(), up }); }
        self.old = v.iter().filter(|p| !p.up).map(|p| (p.id, p.start)).collect(); self.ptr = v;
    }
}

#[derive(Default)]
struct Pad { held: [bool; 4], stick: Option<(u64, Vec2)> }
impl Pad {
    fn spots(a: &App) -> [(f32, f32, f32); 4] { let u = a.u; let (r, b) = (a.w - 6.0 * u, a.h - 5.0 * u); [(r - 13.0 * u, b - 13.0 * u, 12.5), (r - 38.0 * u, b - 9.0 * u, 9.5), (r - 33.0 * u, b - 30.0 * u, 8.5), (r - 9.0 * u, b - 37.0 * u, 9.0)] }
    fn read(&mut self, a: &App) -> Input {
        let sp = Pad::spots(a); let mut h = [false; 4]; let mut i = Input::default();
        if let Some((id, _)) = self.stick { if !a.ptr.iter().any(|p| p.id == id && !p.up) { self.stick = None; } }
        for p in a.ptr.iter().filter(|p| !p.up || p.new) {
            if p.start.x < a.w * 0.45 { if self.stick.is_none() && p.new && p.start.y > a.h * 0.2 { self.stick = Some((p.id, p.p)); }
                if let Some((id, o)) = &mut self.stick { if *id == p.id { let r = 9.0 * a.u; let dx = p.p.x - o.x; if dx.abs() > r { o.x = p.p.x - r * dx.signum(); } let k = (p.p.x - o.x) / r; if k.abs() > 0.22 { i.mx = (k * 1.4).clamp(-1.0, 1.0); } } }
            } else { let mut b = (1.35, 9); for (k, s) in sp.iter().enumerate() { let q = p.start.distance(vec2(s.0, s.1)) / (s.2 * a.u); if q < b.0 { b = (q, k); } } if b.1 < 4 { h[b.1] = true; } }
        }
        let k = |l: &[KeyCode]| l.iter().any(|c| is_key_down(*c));
        if k(&[KeyCode::Left, KeyCode::A]) { i.mx = -1.0; } if k(&[KeyCode::Right, KeyCode::D]) { i.mx = 1.0; }
        h[0] |= k(&[KeyCode::Z, KeyCode::J, KeyCode::Space]); h[1] |= k(&[KeyCode::Down, KeyCode::X, KeyCode::K]); h[2] |= k(&[KeyCode::C, KeyCode::L]); h[3] |= k(&[KeyCode::Up, KeyCode::I]);
        let b = |n: usize, o: &[bool; 4]| Btn { p: h[n] && !o[n], h: h[n], r: !h[n] && o[n] };
        i.a = b(0, &self.held); i.b = b(1, &self.held); i.c = b(2, &self.held); i.d = b(3, &self.held); self.held = h; i
    }
    fn draw(&self, a: &App, w: &World, h: usize) {
        let p = &w.p[h]; let air = !p.ground(); let srv = w.phase == Phase::Serve && w.server == h;
        let l = [if srv { "SACAR" } else if air && p.act == Act::Jump { "CORTAR" } else { "PULAR" }, if w.touches == 1 && w.poss == 0 && w.last_p != Some(h) { "LEVANTAR" } else { "RECEBER" }, "LARGAR", "BLOQUEAR"];
        let c = [HOME, 0x1d9a94, 0xe08a1e, 0x7b4bd1]; let dis = [false, srv, !(air && p.act == Act::Jump), srv];
        for (k, s) in Pad::spots(a).iter().enumerate() { let on = self.held[k]; let r = s.2 * a.u * if on { 0.92 } else { 1.0 }; let o = if dis[k] { 0.35 } else { 0.88 };
            draw_poly(s.0, s.1, 60, r + a.u * 0.7, 0.0, al(hex(INK), o * 0.8)); draw_poly(s.0, s.1, 60, r, 0.0, al(hex(c[k]), if on { 1.0 } else { o }));
            a.text(l[k], s.0, s.1 + s.2 * 0.13 * a.u, s.2 * if l[k].len() > 6 { 0.4 } else { 0.5 }, al(WHITE, if dis[k] { 0.6 } else { 1.0 }), 0.5, true); }
        let (o, kx) = if let Some((id, o)) = self.stick { (o, a.ptr.iter().find(|p| p.id == id).map_or(0.0, |p| p.p.x - o.x)) } else { (vec2(24.0 * a.u, a.h - 19.0 * a.u), 0.0) };
        let r = 11.0 * a.u; draw_poly(o.x, o.y, 60, r, 0.0, al(hex(INK), 0.35)); draw_circle_lines(o.x, o.y, r, a.u * 0.6, al(WHITE, 0.5));
        for s in [-1.0, 1.0] { let q = o.x + s * r * 0.78; draw_triangle(vec2(q + s * a.u * 1.5, o.y), vec2(q - s * a.u, o.y - a.u * 1.8), vec2(q - s * a.u, o.y + a.u * 1.8), al(WHITE, 0.75)); }
        draw_poly(o.x + kx, o.y, 48, 5.2 * a.u, 0.0, al(hex(0xfff6e6), 0.9));
    }
}

#[macroquad::main(conf)]
async fn main() {
    let mut a = App { f1: load_ttf_font_from_bytes(include_bytes!("../assets/titulo.ttf")).unwrap(), f2: load_ttf_font_from_bytes(include_bytes!("../assets/texto.ttf")).unwrap(), ptr: vec![], old: vec![], u: 1.0, w: 1.0, h: 1.0 };
    let gymt = gym(); let mut scr = Scr::Menu; let mut back = Scr::Menu; let mut prm = Params::default(); let mut role = 0usize; let mut seed = (miniquad::date::now() as u64 & 0xffffff) as u32;
    let mut w = World::new(Mode::Demo, None, prm, seed); let mut pad = Pad::default(); let mut pend = Input::default();
    let mut poses: [Pose; 6] = [[0.0; 10]; 6]; let mut fx: Vec<Fx> = vec![]; let mut msg: Option<Msg> = None; let mut trail: Vec<Vec2> = vec![];
    let (mut acc, mut stop, mut slow, mut shake, mut netsh, mut clock, mut camx) = (0.0f32, 0.0f32, 0.0f32, 0.0f32, 0.0f32, 0.0f32, 0.0f32);
    loop {
        let dt = get_frame_time().min(0.05); clock += dt; a.w = screen_width(); a.h = screen_height(); a.u = a.h / 100.0; a.poll();
        if a.h > a.w * 1.05 { clear_background(hex(0x3a1f4d)); a.u = a.w / 60.0; a.text("Vire o celular", a.w / 2.0, a.h * 0.5, 8.0, hex(0xffd27a), 0.5, true); a.text("O jogo é na horizontal", a.w / 2.0, a.h * 0.5 + 6.0 * a.u, 4.0, WHITE, 0.5, false); next_frame().await; continue; }
        // ---- simulação ----
        if scr != Scr::Pause && !(scr == Scr::Lab && back == Scr::Pause) {
            if scr == Scr::Play { let i = pad.read(&a); let mg = |o: Btn, n: Btn| Btn { p: o.p || n.p, h: n.h, r: o.r || n.r }; pend = Input { mx: i.mx, a: mg(pend.a, i.a), b: mg(pend.b, i.b), c: mg(pend.c, i.c), d: mg(pend.d, i.d) }; }
            if stop > 0.0 { stop -= dt; } else { slow = (slow - dt).max(0.0); acc += dt * w.prm.speed * if slow > 0.0 { 0.35 } else { 1.0 }; }
            while acc >= 1.0 / 120.0 { acc -= 1.0 / 120.0; w.step(1.0 / 120.0, pend); for b in [&mut pend.a, &mut pend.b, &mut pend.c, &mut pend.d] { b.p = false; b.r = false; } }
        }
        let quiet = if scr == Scr::Menu || scr == Scr::Lab { 0.0 } else { 1.0 };
        let evs = std::mem::take(&mut w.ev);
        for (e, x, y) in evs {
            let mut ring = |k: u8, c: u32, n: usize| { fx.push(Fx { x, y, t: 0.0, k, c: hex(c), a: 0.0 }); for j in 0..n { fx.push(Fx { x, y, t: 0.0, k: 2, c: hex(c), a: j as f32 * 6.283 / n as f32 + x }); } };
            let free = msg.as_ref().map_or(true, |m| m.t > 0.3 || !m.big);
            let mut say = |s: &str, c: u32, big: bool| msg = Some(Msg { s: s.into(), t: 0.0, c: hex(c), big });
            let mine = w.last_side == 0;
            match e {
                Ev::Spike(p) => { ring(0, if p { 0xffd27a } else { 0xffffff }, if p { 12 } else { 6 }); snd(0, quiet * if p { 1.0 } else { 0.75 }); shake = if p { 0.16 } else { 0.08 }; stop = if p { 0.07 } else { 0.03 }; if p && w.last_p == w.human && w.human.is_some() { say("CORTADA PERFEITA!", 0xffd27a, false); slow = 0.12; } }
                Ev::Tip => { snd(2, quiet * 0.6); if mine { say("Largada", 0xfff6e6, false); } }
                Ev::Serve => { ring(0, 0xffffff, 5); snd(0, quiet * 0.6); }
                Ev::Pass(p) => { ring(1, 0x9ff0e0, 0); snd(1, quiet * 0.7); if p && w.last_p == w.human && w.human.is_some() { say("RECEPÇÃO PERFEITA!", 0x9ff0e0, false); } }
                Ev::Set => { ring(1, 0xffffff, 0); snd(2, quiet * 0.5); }
                Ev::Quick => { ring(1, 0xffd27a, 0); snd(2, quiet * 0.8); say("BOLA RÁPIDA!", 0xffd27a, false); }
                Ev::Dive => snd(5, quiet * 0.35),
                Ev::Stuff => { ring(0, 0xc9a7ff, 14); snd(3, quiet); shake = 0.2; stop = 0.09; say("BLOQUEIO!", 0xc9a7ff, true); }
                Ev::Touch => { ring(1, 0xc9a7ff, 0); snd(3, quiet * 0.5); say("Tocou no bloqueio", 0xfff6e6, false); }
                Ev::Tool => { snd(3, quiet * 0.5); say("Explorou o bloqueio!", 0xffd27a, false); }
                Ev::Shank => { ring(0, 0xff7a6b, 8); snd(1, quiet); say("Defesa quebrada!", 0xff9a8b, false); }
                Ev::Net => { snd(1, quiet * 0.4); netsh = 1.0; }
                Ev::Floor => { ring(3, 0xffd9b0, 10); snd(5, quiet); shake = shake.max(0.12); }
                Ev::Out => { snd(5, quiet * 0.8); say("FORA!", 0xfff6e6, true); }
                Ev::Point(s) => { snd(4, quiet * 0.5); if s == 0 { snd(6, quiet * 0.8); } if free { say(if s == 0 { "PONTO!" } else { "Ponto deles" }, if s == 0 { 0xffd27a } else { 0xa9c2ff }, s == 0); } }
                Ev::Over(_) => { snd(4, quiet); snd(6, quiet); }
            }
        }
        if w.mode == Mode::Demo && w.phase == Phase::Over && w.t > 3.0 { seed += 1; w = World::new(Mode::Demo, None, prm, seed); }
        // ---- câmera ----
        let vh = 7.7; let mut v = View { s: a.h / vh, cx: 0.0, oy: a.h * 0.8, w: a.w };
        let half = a.w / v.s / 2.0; let foc = w.human.map_or(w.b.x * 0.6, |h| w.b.x * 0.55 + w.p[h].x * 0.35); let lim = (9.8 - half).max(0.0);
        camx += (foc.clamp(-lim, lim) - camx) * (dt * 4.0).min(1.0); shake = (shake - dt * 0.6).max(0.0); netsh = (netsh - dt * 1.5).max(0.0);
        v.cx = camx + (clock * 71.0).sin() * shake * 0.6; v.oy += (clock * 83.0).cos() * shake * v.s * 0.6;
        // ---- cena ----
        clear_background(hex(0x3a1f4d)); bg(&v, &gymt.texture);
        let zs = [0.02, 0.16, -0.12, 0.02, 0.16, -0.12];
        for i in 0..6 { shadow(&v, &w.p[i], zs[i]); }
        let bs = v.p(w.b.x, 0.0); let br = 0.26 * v.s * (1.0 - w.b.y * 0.07).max(0.4); draw_ellipse(bs.x, bs.y, br, br * 0.25, 0.0, Color::new(0.1, 0.03, 0.12, 0.45));
        // onde a bola vai cair
        if w.phase == Phase::Rally { if let Some((_, x)) = w.when(BR) { if w.b.y > 0.8 && x.abs() < 11.0 { let p = v.p(x, 0.0); let k = 0.32 * v.s; draw_ellipse_lines(p.x, p.y, k, k * 0.27, 0.0, a.u * 0.6, al(hex(if x < 0.0 { 0xffd27a } else { 0xffffff }), 0.85)); } } }
        net(&v, netsh * (clock * 40.0).sin());
        for i in 0..6 { let tg = pose_for(&w.p[i], &w, i, clock); let k = 1.0 - (-dt * if matches!(w.p[i].act, Act::Swing) { 60.0 } else { 20.0 }).exp(); for j in 0..10 { poses[i][j] += (tg[j] - poses[i][j]) * k; } }
        for i in [4, 1, 3, 0, 5, 2] { player(&v, &w.p[i], &poses[i], i, zs[i], Some(i) == w.human && scr != Scr::Menu, clock); }
        // rastro
        trail.push(vec2(w.b.x, w.b.y)); if trail.len() > 12 { trail.remove(0); }
        if w.b.hot { for k in 1..trail.len() { let (p, q) = (v.p(trail[k - 1].x, trail[k - 1].y), v.p(trail[k].x, trail[k].y)); let f = k as f32 / trail.len() as f32; if p.distance(q) < v.s * 1.5 { draw_line(p.x, p.y, q.x, q.y, 0.36 * v.s * f, al(hex(if w.last_side == 0 { 0xffb03c } else { 0x7fb0ff }), 0.55 * f)); } } }
        ball(&v, &w.b);
        // anel que mostra a hora de cortar
        if let Some(h) = w.human { if scr == Scr::Play && w.phase == Phase::Rally && (w.serving && w.server == h || w.poss == 0 && w.touches == 2 && w.plan.map_or(false, |p| p.who == h)) { if let Some((t, x)) = w.when(w.top(h) - 0.05) { if t < 0.9 { let p = v.p(x, w.top(h) - 0.05); let c = hex(if t < 0.12 { 0x8dff9a } else { 0xffd27a }); draw_circle_lines(p.x, p.y, 0.25 * v.s, a.u * 0.8, c); draw_circle_lines(p.x, p.y, (0.25 + t * 1.3) * v.s, a.u * 0.5, al(c, 0.8)); } } } }
        for f in fx.iter_mut() { f.t += dt; let p = v.p(f.x, f.y); let k = f.t / 0.35; if k > 1.0 { continue; }
            match f.k { 0 | 1 => draw_circle_lines(p.x, p.y, (0.2 + k * if f.k == 0 { 0.9 } else { 0.45 }) * v.s, (1.0 - k) * v.s * if f.k == 0 { 0.14 } else { 0.06 }, al(f.c, 1.0 - k)), 3 => { let e = (0.3 + k * 0.9) * v.s; draw_ellipse_lines(p.x, p.y, e, e * 0.25, 0.0, (1.0 - k) * v.s * 0.1, al(f.c, 1.0 - k)); }
                _ => { let d = vec2(f.a.cos(), f.a.sin()); let q = p + d * (0.3 + k * 0.9) * v.s; let r = q + d * (1.0 - k) * 0.35 * v.s; draw_line(q.x, q.y, r.x, r.y, 0.05 * v.s, al(f.c, 1.0 - k)); } } }
        fx.retain(|f| f.t < 0.35);
        // bola acima da tela
        let bp = v.p(w.b.x, w.b.y); if bp.y < -0.1 * v.s { draw_triangle(vec2(bp.x, a.u * 1.5), vec2(bp.x - 2.5 * a.u, 5.5 * a.u), vec2(bp.x + 2.5 * a.u, 5.5 * a.u), hex(0xffd27a)); }
        let (cx, u) = (a.w / 2.0, a.u);
        // ---- telas ----
        if scr == Scr::Play || scr == Scr::Pause {
            let h = w.human.unwrap_or(0);
            if w.mode == Mode::Train { a.stext(&format!("Cortadas: {}", w.hits), cx, 11.0 * u, 8.0, WHITE, 0.5); }
            else { a.slab(cx - 25.0 * u, 2.5 * u, 24.0 * u, 11.0 * u, hex(HOME)); a.slab(cx + 1.0 * u, 2.5 * u, 24.0 * u, 11.0 * u, hex(AWAY));
                a.text("NÓS", cx - 21.0 * u, 9.6 * u, 4.6, WHITE, 0.0, true); a.text("ELES", cx + 21.0 * u, 9.6 * u, 4.6, WHITE, 1.0, true);
                a.text(&w.score[0].to_string(), cx - 5.0 * u, 11.6 * u, 10.5, WHITE, 1.0, true); a.text(&w.score[1].to_string(), cx + 5.0 * u, 11.6 * u, 10.5, WHITE, 0.0, true);
                for i in 0..3 { let on = i < w.touches as usize; draw_circle(cx + (i as f32 - 1.0) * 4.0 * u, 17.5 * u, 1.2 * u, if on { hex(if w.poss == 0 { HOME } else { AWAY }) } else { al(WHITE, 0.4) }); } }
            // guarda (cansaço da defesa)
            let g = w.p[h].guard / 100.0; a.slab(5.0 * u, 5.0 * u, 34.0 * u, 3.6 * u, al(hex(INK), 0.8)); a.slab(5.6 * u, 5.6 * u, (32.8 * g).max(1.0) * u, 2.4 * u, hex(if g > 0.4 { 0x2fd0b5 } else { 0xff7a6b })); a.text("Defesa", 5.5 * u, 13.0 * u, 4.0, WHITE, 0.0, false);
            if scr == Scr::Play {
                if w.phase != Phase::Over { pad.draw(&a, &w, h); }
                let px = a.w - 14.0 * u; if a.tap(px, 2.0 * u, 12.0 * u, 12.0 * u) || is_key_pressed(KeyCode::Escape) { scr = Scr::Pause; snd(7, 0.5); }
                draw_circle(px + 6.0 * u, 8.0 * u, 5.0 * u, al(hex(INK), 0.6)); for s in [-1.0, 1.0] { draw_rectangle(px + 6.0 * u + s * 1.5 * u - 0.7 * u, 5.8 * u, 1.4 * u, 4.4 * u, WHITE); }
                if w.phase == Phase::Serve { if w.server == h { a.stext("Segure SACAR e solte. Depois PULAR e CORTAR", cx, 28.0 * u, 5.2, hex(0xfff6e6), 0.5);
                    let bw = 40.0 * u; a.slab(cx - bw / 2.0, 32.0 * u, bw, 4.0 * u, al(hex(INK), 0.8)); a.slab(cx - bw / 2.0, 32.0 * u, (bw * w.charge).max(3.0 * u), 4.0 * u, hex(0xffd27a)); } }
                else if w.mode == Mode::Train && w.hits < 3 { a.stext("Quando o anel fechar: PULAR e depois CORTAR", cx, 21.0 * u, 5.2, hex(0xfff6e6), 0.5); }
            }
            if scr == Scr::Play { if let Some(m) = &mut msg { m.t += dt; let k = (m.t / 0.12).min(1.0); let sz = if m.big { 15.0 } else { 8.5 } * (1.4 - 0.4 * k); if m.t < if m.big { 1.4 } else { 0.9 } && w.phase != Phase::Over { a.stext(&m.s, cx, 38.0 * u, sz, m.c, 0.5); } } }
            if w.phase == Phase::Over && w.t > 0.8 && scr == Scr::Play {
                draw_rectangle(0.0, 0.0, a.w, a.h, al(hex(INK), 0.55)); a.stext(if w.winner == 0 { "VITÓRIA!" } else { "DERROTA" }, cx, 40.0 * u, 24.0, hex(if w.winner == 0 { 0xffd27a } else { 0xa9c2ff }), 0.5);
                a.stext(&format!("{} a {}", w.score[0], w.score[1]), cx, 53.0 * u, 10.0, WHITE, 0.5);
                if a.button("Jogar de novo", cx - 42.0 * u, 64.0 * u, 40.0 * u, 14.0 * u, true, 7.0) { seed += 7; w = World::new(Mode::Match, Some(role), prm, seed); msg = None; }
                if a.button("Menu", cx + 4.0 * u, 64.0 * u, 34.0 * u, 14.0 * u, false, 7.0) { scr = Scr::Menu; w = World::new(Mode::Demo, None, prm, seed); }
            }
            if scr == Scr::Pause {
                draw_rectangle(0.0, 0.0, a.w, a.h, al(hex(INK), 0.65)); a.stext("PAUSA", cx, 27.0 * u, 16.0, WHITE, 0.5);
                if a.button("Continuar", cx - 25.0 * u, 36.0 * u, 50.0 * u, 13.0 * u, true, 7.0) { scr = Scr::Play; pad = Pad::default(); }
                if a.button("Laboratório", cx - 25.0 * u, 53.0 * u, 50.0 * u, 13.0 * u, false, 7.0) { scr = Scr::Lab; back = Scr::Pause; }
                if a.button("Sair para o menu", cx - 25.0 * u, 70.0 * u, 50.0 * u, 13.0 * u, false, 7.0) { scr = Scr::Menu; w = World::new(Mode::Demo, None, prm, seed); }
            }
        } else if scr == Scr::Menu {
            for i in 0..80 { let k = i as f32 / 80.0; let e = |j: f32| (a.w * 0.66 * j / 80.0).round(); draw_rectangle(e(i as f32), 0.0, e(i as f32 + 1.0) - e(i as f32), a.h, al(hex(0x2a1238), 0.94 * (1.0 - k * k * k))); }
            let x = (a.w * 0.05).max(6.0 * u); a.stext("CORTADA", x, 24.0 * u, 25.0, hex(0xffd27a), 0.0); a.text("Vôlei 3 contra 3", x + u, 32.0 * u, 6.0, WHITE, 0.0, false);
            a.text("Sua posição", x, 42.0 * u, 4.8, hex(0xffd9b0), 0.0, false);
            for (k, n) in ["Atacante", "Levantador", "Central"].iter().enumerate() { if a.button(n, x + k as f32 * 29.0 * u, 44.5 * u, 27.5 * u, 10.0 * u, role == k, 5.4) { role = k; } }
            a.text("Adversário", x, 61.5 * u, 4.8, hex(0xffd9b0), 0.0, false);
            for (k, n) in ["Fácil", "Médio", "Difícil"].iter().enumerate() { if a.button(n, x + k as f32 * 29.0 * u, 64.0 * u, 27.5 * u, 10.0 * u, prm.diff == k, 5.4) { prm.diff = k; } }
            let mut go = None;
            if a.button("JOGAR", x, 80.0 * u, 36.0 * u, 14.0 * u, true, 9.0) { go = Some(Mode::Match); }
            if a.button("Treino", x + 38.0 * u, 80.0 * u, 20.0 * u, 14.0 * u, false, 6.0) { go = Some(Mode::Train); }
            if a.button("Laboratório", x + 60.0 * u, 80.0 * u, 32.0 * u, 14.0 * u, false, 5.6) { scr = Scr::Lab; back = Scr::Menu; }
            if let Some(m) = go { seed += 13; let r = if m == Mode::Train { if role == LEVANTADOR { 0 } else { role } } else { role }; w = World::new(m, Some(r), prm, seed); scr = Scr::Play; msg = None; pad = Pad::default(); pend = Input::default(); trail.clear(); snd(4, 0.4); }
        }
        if scr == Scr::Lab {
            draw_rectangle(0.0, 0.0, a.w, a.h, al(hex(0x2a1238), 0.9)); a.stext("LABORATÓRIO", cx, 15.0 * u, 12.0, hex(0xffd27a), 0.5); a.text("Mexa nos valores e teste na hora", cx, 21.5 * u, 4.6, WHITE, 0.5, false);
            let rows: [(&str, &mut f32, f32, f32); 5] = [("Velocidade do jogo", &mut prm.speed, 0.5, 1.5), ("Altura do salto", &mut prm.jump, 0.6, 2.0), ("Força da cortada", &mut prm.force, 0.6, 1.8), ("Tolerância do tempo", &mut prm.window, 0.5, 2.0), ("Gravidade da bola", &mut prm.gravity, 0.5, 1.5)];
            for (k, (n, val, lo, hi)) in rows.into_iter().enumerate() { let y = (26.0 + k as f32 * 11.0) * u; a.text(n, cx - 4.0 * u, y + 6.6 * u, 5.6, WHITE, 1.0, false);
                if a.button("–", cx + 2.0 * u, y, 12.0 * u, 9.0 * u, false, 8.0) { *val = (*val - 0.1).max(lo); } a.text(&format!("{:.0}%", *val * 100.0), cx + 24.0 * u, y + 6.9 * u, 6.6, hex(0xffd27a), 0.5, true); if a.button("+", cx + 34.0 * u, y, 12.0 * u, 9.0 * u, false, 8.0) { *val = (*val + 0.1).min(hi); } }
            if a.button(if prm.assist { "Ajuda no salto: ligada" } else { "Ajuda no salto: desligada" }, cx - 64.0 * u, 84.0 * u, 52.0 * u, 12.0 * u, prm.assist, 5.2) { prm.assist = !prm.assist; }
            if a.button("Restaurar", cx - 8.0 * u, 84.0 * u, 28.0 * u, 12.0 * u, false, 5.4) { prm = Params { diff: prm.diff, ..Default::default() }; }
            if a.button("Voltar", cx + 24.0 * u, 84.0 * u, 34.0 * u, 12.0 * u, true, 6.4) { scr = back; }
            w.prm = prm;
        }
        next_frame().await
    }
}
