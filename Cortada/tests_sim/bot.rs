#[path="../src/sim.rs"] #[allow(dead_code)] mod sim; use sim::*;
fn main(){ for diff in 0..3 { for role in [None,Some(0usize),Some(1),Some(2)] {
 let (mut ev,mut wins,mut pts,mut time,mut cont)=(std::collections::BTreeMap::new(),0,[0u32;2],0f32,0u32); let n=30;
 for g in 0..n { let mut w=World::new(if role.is_some(){Mode::Match}else{Mode::Demo},role,Params{diff,..Default::default()},777+g*7919);
  let mut el=0.0; let mut prev=false; let mut hold=0.0;
  while w.phase!=Phase::Over && el<1500.0 { el+=1./120.; let mut i=Input::default();
   if let Some(h)=role { // robô simples no lugar da pessoa: reage à bola com botões
    let p=w.p[h]; if w.phase==Phase::Serve&&w.server==h { if w.t>0.8 {hold+=1./120.; i.a.h=hold<0.5; i.a.p=!prev; prev=true;} } else {prev=false;hold=0.0;
     if w.serving&&w.server==h { if p.ground(){ if let Some((t,_))=w.when(w.top(h)-0.05){ if t<0.34{i.a.p=true}} } else if w.b.y-p.y<HAND+0.25 && w.b.vy<0.0{i.a.p=true;i.mx=0.0} }
     else if w.poss==0&&w.touches==2&&w.plan.map_or(false,|k|k.who==h){ if p.ground(){ let x=w.when(w.top(h)-0.05); if let Some((t,x))=x { i.mx=((x-1.2-p.x)*2.).clamp(-1.,1.); if t<0.36{i.a.p=true}} } else if (w.b.x-p.x-0.35).hypot(w.b.y-p.y-HAND)<0.45{i.a.p=true;} }
     else if w.chaser[0]==Some(h){ let hh=if w.touches==1&&w.poss==0{2.1}else{0.95}; if let Some((t,x))=w.when(hh){ i.mx=((x-0.2-p.x)*3.).clamp(-1.,1.); if t<0.15{i.b.p=true}} }
     else { let g=[-5.6,-2.0,-3.6][h]; i.mx=((g-p.x) as f32).clamp(-1.,1.);} } }
   w.step(1./120.,i); for (e,_,_) in w.ev.drain(..){ *ev.entry(match e{Ev::Point(_)=>"Ponto".to_string(),e=>format!("{:?}",e)}).or_insert(0)+=1; if matches!(e,Ev::Spike(_)|Ev::Tip|Ev::Pass(_)|Ev::Set){cont+=1} }
   assert!(w.b.x.is_finite()&&w.b.y.is_finite()&&w.b.x.abs()<200.0); }
  if el>=1500.0{cont+=0;print!("TRAVOU  {:?} t{} serv{} poss{} tq{} b{:.1},{:.1}",w.phase,w.t,w.server,w.poss,w.touches,w.b.x,w.b.y);} 
  time+=el; if w.score[0]>w.score[1]{wins+=1} pts[0]+=w.score[0];pts[1]+=w.score[1]; }
 println!("dif {} papel {:?}: vitorias {}/{} pontos {:?} s/partida {:.0} toques/ponto {:.1}\n   {:?}",diff,role,wins,n,pts,time/n as f32,cont as f32/(pts[0]+pts[1]) as f32,ev); }}}
