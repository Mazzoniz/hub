// Desenho: ginásio, jogadores articulados, bola e efeitos. Tudo feito por código.
use crate::sim::*;
use macroquad::prelude::*;

pub fn hex(c: u32) -> Color { Color::from_rgba((c >> 16) as u8, (c >> 8) as u8, c as u8, 255) }
pub fn al(mut c: Color, a: f32) -> Color { c.a = a; c }
fn mixc(a: Color, b: Color, k: f32) -> Color { Color::new(a.r + (b.r - a.r) * k, a.g + (b.g - a.g) * k, a.b + (b.b - a.b) * k, 1.0) }
pub const INK: u32 = 0x1b1626;
pub const HOME: u32 = 0xf2503b;
pub const AWAY: u32 = 0x2f6bff;

#[derive(Clone, Copy)]
pub struct View { pub s: f32, pub cx: f32, pub oy: f32, pub w: f32 }
impl View { pub fn p(&self, x: f32, y: f32) -> Vec2 { vec2(self.w * 0.5 + (x - self.cx) * self.s, self.oy - y * self.s) } }

fn quad(a: Vec2, b: Vec2, c: Vec2, d: Vec2, k: Color) { draw_triangle(a, b, c, k); draw_triangle(a, c, d, k); }
fn limb(a: Vec2, b: Vec2, ra: f32, rb: f32, c: Color) {
    let n = (b - a).normalize_or_zero().perp();
    quad(a + n * ra, b + n * rb, b - n * rb, a - n * ra, c);
    draw_circle(a.x, a.y, ra, c); draw_circle(b.x, b.y, rb, c);
}

// ---------- ginásio (desenhado uma vez numa imagem) ----------
pub const BGW: f32 = 30.0; pub const BGH: f32 = 9.0; const FL: f32 = 2.0; // metros abaixo do chão
pub fn gym() -> RenderTarget {
    let k = 120.0; let (w, h) = (BGW * k, BGH * k);
    let rt = render_target(w as u32, h as u32); rt.texture.set_filter(FilterMode::Linear);
    let mut cam = Camera2D::from_display_rect(Rect::new(0.0, 0.0, w, h)); cam.render_target = Some(rt.clone()); set_camera(&cam);
    let p = |x: f32, y: f32| vec2((x + BGW / 2.0) * k, h - (y + FL) * k);
    // parede em degradê
    let (top, bot) = (hex(0x3a1f4d), hex(0xb8436a));
    for i in 0..60 { let y0 = 7.0 * i as f32 / 60.0; let a = p(-15.0, y0 + 0.13); draw_rectangle(a.x, a.y, w, 0.14 * k, mixc(bot, top, i as f32 / 59.0)); }
    // janelas altas com sol da tarde
    for i in 0..7 { let x = -13.4 + i as f32 * 4.0; let a = p(x, 6.75);
        draw_rectangle(a.x, a.y, 2.8 * k, 1.45 * k, hex(0x2b1739));
        for j in 0..4 { let a = p(x + 0.08 + j as f32 * 0.68, 6.67); draw_rectangle(a.x, a.y, 0.6 * k, 1.29 * k, mixc(hex(0xffd27a), hex(0xff8a5c), (i as f32 / 6.0 - 0.5).abs() * 1.6)); }
        quad(p(x, 5.3), p(x + 2.8, 5.3), p(x + 1.2, 0.35), p(x - 2.6, 0.35), Color::new(1.0, 0.8, 0.5, 0.07)); }
    // arquibancada com torcida
    let mut r = 12345u32; let mut rn = || { r ^= r << 13; r ^= r >> 17; r ^= r << 5; (r % 1000) as f32 / 1000.0 };
    let shirts = [HOME, HOME, 0xffd27a, 0xf3e9dc, AWAY, 0x7b4bd1, 0x2aa198];
    let skins = [0xf1c7a3, 0xd79a6c, 0x9a6240, 0x6d432c];
    for row in (0..5).rev() { let y = 1.25 + row as f32 * 0.62; let dk = 0.4 - row as f32 * 0.05;
        let a = p(-15.0, y + 0.02); draw_rectangle(a.x, a.y, w, 0.66 * k, mixc(hex(INK), hex(0x5a2b56), dk));
        let mut x = -15.0; while x < 15.0 { x += 0.42 + rn() * 0.22; if rn() < 0.13 { continue; }
            let bob = rn() * 0.08; let c = mixc(hex(0x46234f), hex(shirts[(rn() * 6.99) as usize]), dk); let s = mixc(hex(0x46234f), hex(skins[(rn() * 3.99) as usize]), dk + 0.1);
            let b = p(x, y + 0.2 + bob); limb(b, b + vec2(0.0, 0.3 * k), 0.15 * k, 0.17 * k, c);
            let hd = p(x, y + 0.46 + bob); draw_circle(hd.x, hd.y, 0.115 * k, s); draw_circle(hd.x, hd.y - 0.035 * k, 0.11 * k, mixc(hex(0x2a1530), hex(0x3a2418), rn()));
            draw_circle(hd.x + 0.02 * k, hd.y + 0.03 * k, 0.09 * k, s); } }
    // mureta com faixas
    let a = p(-15.0, 1.32); draw_rectangle(a.x, a.y, w, 1.0 * k, hex(0x241433)); draw_rectangle(a.x, a.y, w, 0.05 * k, hex(0xffd27a));
    for i in 0..10 { let x = -14.6 + i as f32 * 3.0; let c = [HOME, 0xf3e9dc, AWAY][i % 3]; quad(p(x, 1.16), p(x + 2.5, 1.16), p(x + 2.4, 0.56), p(x - 0.1, 0.56), hex(c));
        for j in 0..3 { let q = x + 0.35 + j as f32 * 0.6; quad(p(q + 0.25, 1.02), p(q + 0.5, 1.02), p(q + 0.3, 0.7), p(q + 0.05, 0.7), al(hex(INK), 0.35)); } }
    // piso
    let a = p(-15.0, 0.42); draw_rectangle(a.x, a.y, w, 2.5 * k, hex(0x157a78));
    for i in 0..18 { let a = p(-15.0, 0.42 - i as f32 * 0.03); draw_rectangle(a.x, a.y, w, 0.035 * k, al(hex(0x0b3f47), 0.4 * (1.0 - i as f32 / 18.0))); }
    quad(p(-7.55, 0.3), p(7.55, 0.3), p(9.0, -1.0), p(-9.0, -1.0), hex(0xf0a35e));
    for i in 0..13 { let y = 0.3 - 0.1 * i as f32; let e = 7.55 + (0.3 - y) * 1.115; let a = p(-e, y); draw_rectangle(a.x, a.y, e * 2.0 * k, 1.5, al(hex(0xb8643a), 0.2)); }
    let wl = hex(0xfff6e6); let ln = |a: Vec2, b: Vec2, t: f32| draw_line(a.x, a.y, b.x, b.y, t, wl);
    ln(p(-7.55, 0.3), p(7.55, 0.3), 6.0); ln(p(-9.0, -1.0), p(9.0, -1.0), 11.0);
    for s in [-1.0, 1.0] { ln(p(s * 7.55, 0.3), p(s * 9.0, -1.0), 8.0); ln(p(s * 2.55, 0.3), p(s * 3.0, -1.0), 7.0); }
    ln(p(0.0, 0.3), p(0.0, -1.0), 7.0);
    set_default_camera();
    rt
}
pub fn bg(v: &View, t: &Texture2D) {
    let a = v.p(-BGW / 2.0, BGH - FL);
    if a.y > 0.0 { draw_rectangle(0.0, 0.0, v.w, a.y + 1.0, hex(0x3a1f4d)); }
    draw_texture_ex(t, a.x, a.y, WHITE, DrawTextureParams { dest_size: Some(vec2(BGW * v.s, BGH * v.s)), flip_y: true, ..Default::default() });
}
pub fn net(v: &View, shake: f32) {
    // rede em perspectiva: poste do fundo e poste da frente
    let (zf, zn) = (0.3, -1.0); let c = hex(0xf7f0e4);
    let f = v.p(0.0, zf); let n = v.p(0.0, zn); let hpx = NET * v.s;
    let w = v.s * 0.035; let sk = shake * v.s * 0.12;
    draw_rectangle(f.x - w, f.y - hpx - 4.0, w * 2.0, hpx + 4.0, hex(0x4b2b4f));
    let top = |k: f32| vec2(f.x + sk * (k * 3.1).sin(), f.y + (n.y - f.y) * k - hpx);
    // vista de lado, a rede quase some: mostra uma lâmina fina com trama
    let lw = v.s * 0.06;
    for i in 0..=8 { let k = i as f32 / 8.0; let a = top(k); draw_line(a.x - lw, a.y + hpx * 0.02, a.x + lw, a.y + hpx * 0.42, 1.5, al(c, 0.5)); draw_line(a.x + lw, a.y, a.x - lw, a.y + hpx * 0.4, 1.5, al(c, 0.5)); }
    let a = top(0.0); let b = top(1.0); draw_line(a.x, a.y, b.x, b.y, v.s * 0.11, c);
    draw_line(a.x, a.y - v.s * 0.8, a.x, a.y, v.s * 0.03, hex(HOME));
    draw_rectangle(n.x - w * 1.5, n.y - hpx - v.s * 0.06, w * 3.0, hpx + v.s * 0.06, hex(INK));
    draw_rectangle(n.x - w * 2.6, n.y - v.s * 1.5, w * 5.2, v.s * 1.5, hex(0xffd27a));
}

// ---------- jogadores ----------
/// ângulos em graus: 0 = para baixo, positivo = para a frente. [tronco, ombro1, cot1, ombro2, cot2, quadril1, joelho1, quadril2, joelho2, cabeça]
pub type Pose = [f32; 10];
#[derive(Clone, Copy)]
pub struct Look { skin: u32, hair: u32, style: u8, _num: u8 }
pub const LOOKS: [Look; 6] = [
    Look { skin: 0xf1c7a3, hair: 0xe8642c, style: 0, _num: 10 }, Look { skin: 0x9a6240, hair: 0x2a1a22, style: 1, _num: 4 }, Look { skin: 0xd79a6c, hair: 0x3a2a55, style: 2, _num: 7 },
    Look { skin: 0xf3d3b5, hair: 0xf1d06b, style: 3, _num: 1 }, Look { skin: 0xe2ab80, hair: 0x27303f, style: 0, _num: 9 }, Look { skin: 0x7a4a32, hair: 0xece6da, style: 1, _num: 12 }];

pub fn pose_for(p: &Player, w: &World, i: usize, clock: f32) -> Pose {
    let br = (clock * 2.6 + i as f32).sin();
    let ready: Pose = [24.0, 48.0, 34.0, 40.0, 40.0, 38.0 + br * 2.0, -66.0 - br * 4.0, 6.0, -52.0 - br * 4.0, -14.0];
    let run_v = p.vx * p.dir();
    match p.act {
        Act::Recv => [30.0, 58.0, 4.0, 54.0, 6.0, 52.0, -88.0, 12.0, -74.0, -20.0],
        Act::Set => [-4.0, 158.0, 18.0, 150.0, 24.0, 10.0, -18.0, -8.0, -14.0, -22.0],
        Act::Dive => [78.0, 118.0, 4.0, 108.0, 6.0, -62.0, -16.0, -48.0, -34.0, -46.0],
        Act::Down => [58.0, 60.0, 50.0, 30.0, 30.0, 70.0, -128.0, -14.0, -84.0, -20.0],
        Act::Jump => if p.vy > 4.5 { [6.0, -40.0, 10.0, -30.0, 10.0, 20.0, -50.0, -14.0, -20.0, -10.0] } else { [-16.0, 236.0, -66.0, 142.0, 8.0, -14.0, -74.0, 16.0, -66.0, -10.0] },
        Act::Swing => { let k = (p.t / 0.16).min(1.0); let k2 = ((p.t - 0.13) / 0.25).clamp(0.0, 1.0); [-6.0 + 30.0 * k, 200.0 - 50.0 * k - 105.0 * k2, 0.0, 40.0, 60.0, 26.0, -22.0, 6.0, -40.0, 0.0] }
        Act::Tip => [4.0, 158.0, 14.0, 60.0, 50.0, 4.0, -44.0, -10.0, -30.0, -6.0],
        Act::Block => [3.0, 172.0, 2.0, 166.0, 4.0, 2.0, -14.0, -6.0, -10.0, 0.0],
        Act::Hold => { let c = if Some(i) == w.human { w.charge } else { 0.0 }; [8.0 + c * 14.0, 40.0, 58.0, 34.0, 52.0, 18.0 + c * 18.0, -26.0 - c * 34.0, -8.0, -20.0 - c * 20.0, 0.0] }
        Act::Free => {
            if matches!(w.phase, Phase::Point | Phase::Over) && w.t > 0.25 && w.mode != Mode::Train {
                return if w.winner == p.side { let h = (clock * 9.0 + i as f32).sin(); [-6.0, 168.0 + h * 12.0, 14.0, 160.0 - h * 12.0, 18.0, 14.0, -28.0 - h * 14.0, -8.0, -24.0 - h * 14.0, -10.0] }
                    else { [24.0, 10.0, 10.0, 4.0, 12.0, 8.0, -14.0, -4.0, -10.0, 26.0] };
            }
            if run_v.abs() > 0.7 { let f = clock * 11.0 * run_v.signum() + i as f32; let (s, c) = (f.sin(), f.cos()); let a = (run_v.abs() / 4.0).min(1.0);
                return [16.0 * run_v.signum() * a + 4.0, -s * 52.0 * a + 8.0, 74.0, s * 52.0 * a + 8.0, 74.0, s * 46.0 * a + 8.0, -30.0 - 46.0 * (1.0 + c) * 0.5, -s * 46.0 * a + 8.0, -30.0 - 46.0 * (1.0 - c) * 0.5, -8.0]; }
            if w.phase == Phase::Serve || w.mode == Mode::Train && p.side == 1 { [14.0, 34.0, 40.0, 26.0, 44.0, 24.0 + br * 2.0, -42.0 - br * 4.0, 2.0, -34.0 - br * 4.0, -8.0] } else { ready }
        }
    }
}
pub fn shadow(v: &View, p: &Player, z: f32) { let a = v.p(p.x, z); let r = 0.36 * (1.0 - p.y * 0.28).max(0.4); draw_ellipse(a.x, a.y, r * v.s, r * 0.2 * v.s, 0.0, Color::new(0.1, 0.03, 0.12, 0.35)); }

pub fn player(v: &View, p: &Player, ps: &Pose, i: usize, z: f32, human: bool, clock: f32) {
    let d = p.dir(); let s = v.s; let lk = LOOKS[i]; let skin = hex(lk.skin); let shade = mixc(skin, hex(0x6b2b4a), 0.28);
    let kit = hex(if p.side == 0 { HOME } else { AWAY }); let kitd = mixc(kit, hex(INK), 0.32); let shorts = hex(if p.side == 0 { 0x3a1230 } else { 0x141a3c }); let ink = hex(INK);
    let v2 = |o: Vec2, a: f32, l: f32| { let r = a.to_radians(); vec2(o.x + r.sin() * d * l * s, o.y + r.cos() * l * s) };
    let (th, sh) = (0.47, 0.47);
    let ext = |h: f32, k: f32| h.to_radians().cos() * th + (h + k).to_radians().cos() * sh;
    let leg = ext(ps[5], ps[6]).max(ext(ps[7], ps[8])).max(0.2);
    let hip = v.p(p.x - d * ps[0].to_radians().sin() * 0.12, p.y + z + leg + 0.06);
    let neck = v2(hip, 180.0 - ps[0], 0.56);
    let up = (neck - hip).normalize_or_zero(); let fw = vec2(d, 0.0);
    let o = 0.022 * s;
    let leg_d = |h: f32, k: f32, back: bool, off: f32| {
        let a = hip + fw * off * s; let kn = v2(a, h, th); let an = v2(kn, h + k, sh); let toe = v2(an, (h + k) * 0.35 + 82.0, 0.17);
        let sk = if back { shade } else { skin }; let md = a.lerp(kn, 0.42);
        for (e, on) in [(o, true), (0.0, false)] { let c = |c: Color| if on { ink } else { c };
            limb(a, kn, 0.115 * s + e, 0.078 * s + e, c(sk)); limb(kn, an, 0.078 * s + e, 0.05 * s + e, c(sk));
            limb(kn.lerp(an, 0.55), an, 0.062 * s + e, 0.055 * s + e, c(hex(0xf7f0e4)));
            limb(an, toe, 0.07 * s + e, 0.05 * s + e, c(if back { mixc(kitd, ink, 0.2) } else { kit }));
            limb(a, md, 0.135 * s + e, 0.125 * s + e, c(if back { mixc(shorts, ink, 0.4) } else { shorts })); }
        limb(kn - up * 0.02 * s, kn + up * 0.03 * s, 0.085 * s, 0.085 * s, if back { hex(0x120e1c) } else { hex(0x2b2338) });
    };
    let arm_d = |a1: f32, e1: f32, back: bool| {
        let a = neck - up * 0.07 * s + fw * if back { 0.05 } else { -0.03 } * s; let el = v2(a, a1, 0.3); let hd = v2(el, a1 + e1, 0.29); let sk = if back { shade } else { skin };
        for (e, on) in [(o, true), (0.0, false)] { let c = |c: Color| if on { ink } else { c };
            limb(a, el, 0.068 * s + e, 0.054 * s + e, c(sk)); limb(el, hd, 0.054 * s + e, 0.04 * s + e, c(sk)); draw_circle(hd.x, hd.y, 0.065 * s + e, c(sk));
            limb(a, a.lerp(el, 0.5), 0.088 * s + e, 0.085 * s + e, c(if back { kitd } else { kit })); }
    };
    arm_d(ps[3], ps[4], true);
    leg_d(ps[7], ps[8], true, 0.03);
    leg_d(ps[5], ps[6], false, -0.02);
    // tronco
    limb(hip, neck, 0.15 * s + o, 0.165 * s + o, ink); limb(hip, neck, 0.15 * s, 0.165 * s, kit);
    limb(hip - up * 0.02 * s, hip + up * 0.05 * s, 0.15 * s, 0.15 * s, shorts);
    let side = up.perp() * if up.perp().x * d > 0.0 { -1.0 } else { 1.0 };
    limb(hip + up * 0.12 * s + side * 0.1 * s, neck - up * 0.02 * s + side * 0.11 * s, 0.03 * s, 0.03 * s, hex(0xf7f0e4));
    // cabeça
    let ha = (ps[0] * 0.5 + ps[9]).to_radians(); let hu = vec2(ha.sin() * d, -ha.cos()); let hf = vec2(ha.cos() * d, ha.sin());
    let hc = neck + hu * 0.25 * s; let hr = 0.185 * s; let at = |f: f32, u: f32| hc + hf * f * hr + hu * u * hr;
    limb(neck, hc, 0.07 * s + o, 0.07 * s + o, ink); limb(neck, hc, 0.07 * s, 0.07 * s, shade);
    let hair = hex(lk.hair); let hs = mixc(hair, ink, 0.25);
    let tri = |a: Vec2, b: Vec2, c: Vec2, k: Color| draw_triangle(a, b, c, k);
    let sway = (clock * 7.0 + i as f32).sin() * 0.06 - p.vx * d * 0.05 + p.vy * -0.03;
    match lk.style { // mechas atrás
        0 => for (f, u, l) in [(-0.6, 0.9, 1.75), (-1.0, 0.3, 1.8), (0.1, 1.1, 1.7), (-1.0, -0.3, 1.55), (0.7, 0.9, 1.6)] { let q = vec2(f, u).normalize(); let t = at(q.x * l + sway, q.y * l); let n = vec2(-q.y, q.x) * 0.5;
            tri(at(q.x * 0.7 + n.x * 1.15, q.y * 0.7 + n.y * 1.15), t + (t - hc).normalize_or_zero() * o * 2.0, at(q.x * 0.7 - n.x * 1.15, q.y * 0.7 - n.y * 1.15), ink); tri(at(q.x * 0.7 + n.x, q.y * 0.7 + n.y), t, at(q.x * 0.7 - n.x, q.y * 0.7 - n.y), hair); },
        2 => { let a = at(-0.8, 0.6); let b = at(-1.75 + sway, 0.35 + sway); let c = at(-2.0 + sway * 3.0, -0.9 + sway * 2.0); limb(a, b, 0.09 * s + o, 0.1 * s + o, ink); limb(b, c, 0.1 * s + o, 0.03 * s + o, ink); limb(a, b, 0.09 * s, 0.1 * s, hair); limb(b, c, 0.1 * s, 0.03 * s, hs); }
        3 => { let b = at(-0.5, 1.15); draw_circle(b.x, b.y, 0.1 * s + o, ink); draw_circle(b.x, b.y, 0.1 * s, hair); }
        _ => {}
    }
    draw_circle(hc.x, hc.y, hr + o, ink); draw_circle(hc.x, hc.y, hr, hair);
    let fc = at(0.2, -0.12); draw_circle(fc.x, fc.y, hr * 0.8, skin);
    let ear = at(-0.35, -0.15); draw_circle(ear.x, ear.y, hr * 0.2, shade);
    // franja
    if lk.style != 1 { tri(at(-0.5, 0.75), at(0.95, 0.5), at(0.25, 0.05), hair); tri(at(0.2, 0.8), at(1.02, 0.35), at(0.85, 0.02), hair); }
    else { tri(at(-0.6, 0.75), at(0.95, 0.45), at(-0.4, 0.3), hair); }
    if p.side == 0 && lk.style == 0 { draw_line(at(-0.95, 0.25).x, at(-0.95, 0.25).y, at(0.95, 0.42).x, at(0.95, 0.42).y, 0.05 * s, hex(0xf7f0e4)); }
    // olhos
    let hard = matches!(p.act, Act::Jump | Act::Swing | Act::Block | Act::Dive);
    for (f, k) in [(0.42, 1.0), (0.82, 0.75)] { let e = at(f, -0.12); let e2 = at(f, -0.36); limb(e, e2, hr * 0.095 * k, hr * 0.085 * k, ink); let g = at(f + 0.03, -0.14); draw_circle(g.x, g.y, hr * 0.045, WHITE);
        let (a, b) = (at(f - 0.18 * k, if hard { 0.2 } else { 0.12 }), at(f + 0.18 * k, if hard { 0.02 } else { 0.14 })); draw_line(a.x, a.y, b.x, b.y, hr * 0.09, hs); }
    let m = at(0.7, -0.58); if hard { draw_circle(m.x, m.y, hr * 0.11, hex(0x7a2036)); } else { let n = at(0.5, -0.56); draw_line(n.x, n.y, m.x, m.y, hr * 0.07, hex(0x7a2036)); }
    arm_d(ps[1], ps[2], false);
    if human { let b = 0.05 * (clock * 5.0).sin(); let t = v.p(p.x, p.y + 2.38 + b); let k = 0.13 * s; for (e, c) in [(o * 1.6, ink), (0.0, hex(0xffd27a))] { draw_triangle(t + vec2(-k - e, -k - e * 0.7), t + vec2(k + e, -k - e * 0.7), t + vec2(0.0, k * 0.6 + e * 1.4), c); } }
}
pub fn ball(v: &View, b: &Ball) {
    let c = v.p(b.x, b.y); let r = 0.2 * v.s;
    draw_circle(c.x, c.y, r + 0.024 * v.s, hex(INK)); draw_circle(c.x, c.y, r, hex(0xfff6e6));
    for k in 0..3 { let a = b.rot + k as f32 * 2.094; let c1 = hex([0xffc93c, HOME, AWAY][k]); let m = 0.62;
        let f = |t: f32, q: f32| c + vec2((a + t).cos(), (a + t).sin()) * r * q;
        for j in 0..5 { let t0 = j as f32 * 0.24; let t1 = t0 + 0.24; quad(f(t0, 0.96), f(t1, 0.96), f(t1 + 0.35, m * 0.45), f(t0 + 0.35, m * 0.45), c1); } }
    draw_circle(c.x - r * 0.3, c.y - r * 0.38, r * 0.22, Color::new(1.0, 1.0, 1.0, 0.7));
}
