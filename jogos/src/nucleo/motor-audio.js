// musica.js — motor de áudio das trilhas e deixas (copiado da página de revisão aprovada, rodada 1 e 2).
// NÃO altere o motor: as seeds aprovadas só repetem o mesmo som com este código exatamente igual.
// Para sons novos, acrescente receitas (sem mudar as existentes) e gere outra rodada de revisão.
// Autoria: Gabura Digital · licença CC BY 4.0
/* ============ MOTOR DE ÁUDIO ============ */
const SR = 44100, NOTAS = ["Dó","Dó#","Ré","Ré#","Mi","Fá","Fá#","Sol","Sol#","Lá","Lá#","Si"];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function R(seed){ // gerador pseudoaleatório com seed (mulberry32)
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { f, n:(x,y)=>x+(y-x)*f(), i:(x,y)=>Math.floor(x+(y-x+1)*f()), p:arr=>arr[Math.floor(f()*arr.length)], c:p=>f()<p };
}
function osc(ctx,out,tipo,f0,f1,t,dur,vol,atq=0.004){
  const o=ctx.createOscillator(), g=ctx.createGain(); o.type=tipo;
  o.frequency.setValueAtTime(f0,t); if(f1) o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+Math.min(atq,dur/2)); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t+dur+0.02);
}
function ruido(ctx,out,r,t,dur,vol,tipo,f0,f1,Q=1,atq=0.008){
  if(!ctx._nz){ const b=ctx.createBuffer(1,SR,SR), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=r.f()*2-1; ctx._nz=b; }
  const s=ctx.createBufferSource(), f=ctx.createBiquadFilter(), g=ctx.createGain(); s.buffer=ctx._nz; s.loop=true;
  f.type=tipo; f.Q.value=Q; f.frequency.setValueAtTime(f0,t); if(f1) f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+Math.min(atq,dur/2)); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, r.f()*0.5); s.stop(t+dur+0.02);
}
// Nota com o timbre do estilo. o.ate = frequência final (glissando); o.onda = forma de onda no retrô.
function voz(ctx,out,est,freq,t,dur,vol,o={}){
  const g=ctx.createGain(); g.connect(out); const fim=t+dur;
  const liga=(os,dest)=>{ os.frequency.setValueAtTime(freq*(os._m||1),t); if(o.ate) os.frequency.exponentialRampToValueAtTime(o.ate*(os._m||1),fim); os.connect(dest); os.start(t); };
  if(est==="instrumental"){ // caixinha de música / marimba: parciais senoidais com decaimento
    const cauda=dur*1.5+0.25;
    [[1,1],[2,0.32],[4,0.1]].forEach(([m,a])=>{ const os=ctx.createOscillator(), pg=ctx.createGain(); os.type="sine"; os._m=m;
      pg.gain.setValueAtTime(a,t); pg.gain.exponentialRampToValueAtTime(0.0001,t+cauda/m); pg.connect(g); liga(os,pg); os.stop(t+cauda+0.02); });
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol*0.6,t+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t+cauda);
  } else if(est==="eletronica"){ // dois dentes de serra desafinados em filtro passa-baixa com varredura
    const f=ctx.createBiquadFilter(); f.type="lowpass"; f.Q.value=5;
    f.frequency.setValueAtTime(Math.min(freq*7,12000),t); f.frequency.exponentialRampToValueAtTime(Math.max(freq*1.5,200),fim); f.connect(g);
    [-8,8].forEach(c=>{ const os=ctx.createOscillator(); os.type="sawtooth"; os.detune.value=c; liga(os,f); os.stop(fim+0.06); });
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol*0.4,t+0.006); g.gain.setValueAtTime(vol*0.4,Math.max(t+0.006,fim-0.04)); g.gain.linearRampToValueAtTime(0,fim+0.04);
  } else { // retrô: onda quadrada ou triangular com envelope reto
    const os=ctx.createOscillator(); os.type=o.onda||"square"; liga(os,g); os.stop(fim+0.02);
    const v=vol*(os.type==="square"?0.3:0.6);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+0.004); g.gain.setValueAtTime(v,Math.max(t+0.004,fim-0.025)); g.gain.linearRampToValueAtTime(0,fim);
  }
}
const nomeNota = m => NOTAS[((m%12)+12)%12];
/* ---- Receitas de SFX: (r, est) => {dur, info, build(ctx,out,r)} ---- */
function seq(r,est,base,ints,passo,ult,rot,o){ // sequência de notas a partir de intervalos em semitons
  return { dur:passo*(ints.length-1)+ult*2.6+0.5, info:`${rot} · base ${nomeNota(base)} · ${ints.length} notas · passo ${Math.round(passo*1000)} ms`,
    build(ctx,out){ ints.forEach((iv,k)=>{ const u=k===ints.length-1; voz(ctx,out,est,hz(base+iv),0.005+k*passo,u?ult:passo*0.95,0.8,o); }); } };
}
const RECEITAS = {
  // comemoração suave: arpejo de sinos subindo + acorde que "abre" com um colchão baixinho e brilhos no fim
  conquista:(r,est)=>{ const base=r.i(55,61), t=r.n(0.14,0.17), forma=r.i(0,2), ult=r.n(2.6,3.2);
    const arpejos=[[0,4,7,12,16,19],[0,7,12,16,19,24],[5,9,12,7,11,14]], fim=[[12,16,19,24],[12,16,19],[12,16,19,24]];
    const mel=arpejos[forma], acorde=fim[forma], tf=t*mel.length+0.08;
    return { dur:tf+ult+0.8, info:`conquista · base ${nomeNota(base)} · ${["arpejo maior","arpejo aberto","cadência IV-V-I"][forma]} · acorde de ${ult.toFixed(1)} s`,
      build(ctx,out){
        mel.forEach((iv,k)=>voz(ctx,out,"instrumental",hz(base+iv),0.005+k*t,t*1.4,0.55));
        acorde.forEach((iv,k)=>{ voz(ctx,out,"instrumental",hz(base+iv),tf+k*0.025,ult,0.5); osc(ctx,out,"sine",hz(base+iv-12),0,tf,ult*1.1,0.08,0.25); });
        osc(ctx,out,"triangle",hz(base-12),0,tf,ult,0.18,0.03);
        [0,1,2].forEach(k=>voz(ctx,out,"instrumental",hz(base+acorde[acorde.length-1]+12+[0,4,7][k]),tf+0.35+k*0.14,0.5,0.18));
      } }; },

  estrelas:(r,est,item)=>{ const base=r.i(64,69), t=r.n(0.2,0.25), mel0=r.p([[0,4,7,12],[0,2,4,7,12],[0,7,4,12]]), ult=r.n(0.9,1.2), mel=item&&item.menos?mel0.slice(0,Math.max(2,mel0.length-item.menos)):mel0;
    return { dur:t*(mel.length-1)+ult*2.6+0.4, info:`jingle de estrelas · base ${nomeNota(base)} · ${mel.length} notas`,
      build(ctx,out){ mel.forEach((iv,k)=>{ const u=k===mel.length-1; voz(ctx,out,est,hz(base+iv),0.005+k*t,u?ult:t*0.9,0.75);
        if(u) [4,7].forEach(h=>voz(ctx,out,est,hz(base+h),0.005+k*t,ult,0.35)); }); } }; },
  fanfarra:(r,est)=>{ const base=r.i(60,65), t=r.n(0.25,0.3), mel=r.p([[0,0,0,4,7,7,4,7,12],[7,7,7,12,9,12,16,12],[0,4,7,12,7,12,16,19]]), ult=r.n(1.4,1.8);
    return { dur:t*(mel.length-1)+ult+0.6, info:`fanfarra · base ${nomeNota(base)} · ${mel.length} notas`,
      build(ctx,out){ mel.forEach((iv,k)=>{ const u=k===mel.length-1; voz(ctx,out,est,hz(base+iv),0.005+k*t,u?ult:t*0.8,0.7);
        voz(ctx,out,est,hz(base+iv-12),0.005+k*t,u?ult:t*0.8,0.35,{onda:"triangle"}); }); } }; },
  eletrica:(r,est)=>{ const f0=r.n(80,120), d=r.n(0.8,1.2), sobe=r.n(5,8);
    return { dur:d+0.8, info:`ligação elétrica · ${Math.round(f0)} Hz subindo ${sobe.toFixed(1)}× · ${Math.round(d*1000)} ms`,
      build(ctx,out){ osc(ctx,out,"sawtooth",f0,f0*sobe,0.005,d,0.35,d*0.6); ruido(ctx,out,r,0.005,d,0.25,"bandpass",300,4000,2,d*0.5);
        voz(ctx,out,"retro",hz(r.i(76,81)),d*0.92,0.25,0.5,{onda:"square"}); voz(ctx,out,"retro",hz(r.i(83,86)),d*0.92+0.09,0.3,0.45,{onda:"square"}); } }; },
  acerto:(r,est)=>seq(r,est,r.i(67,76),r.p([[0,4,7],[0,7,12],[0,4,7,12],[0,5,9]]),r.n(0.07,0.11),r.n(0.18,0.3),"arpejo ascendente"),
  erro:(r,est)=>seq(r,est,r.i(55,62),r.p([[0,-3],[0,-2],[0,-5],[0,-1,-3]]),r.n(0.12,0.17),r.n(0.2,0.3),"descida suave",{onda:"triangle"}),
  moeda:(r,est)=>seq(r,est,r.i(81,88),r.p([[0,5],[0,7],[0,4,7]]),r.n(0.05,0.075),r.n(0.2,0.32),"brilho agudo"),
  dica:(r,est)=>seq(r,est,r.i(69,76),r.p([[0,7],[0,4],[7,0,4]]),r.n(0.16,0.24),r.n(0.3,0.45),"sininho",{onda:"triangle"}),
  nivel:(r,est)=>seq(r,est,r.i(60,67),r.p([[0,2,4,7,9,12],[0,4,7,12,16],[0,2,4,5,7,12]]),r.n(0.055,0.08),r.n(0.3,0.45),"escala ascendente"),
  vitoria:(r,est)=>{ const base=r.i(60,67), t=r.n(0.11,0.15), mel=r.p([[0,0,0,4,7,12],[0,4,7,7,12],[7,7,7,12,16],[0,4,7,12,7,12]]), ult=r.n(0.5,0.75);
    return { dur:t*(mel.length-1)+ult*2.6+0.6, info:`fanfarra · base ${nomeNota(base)} · ${mel.length} notas`,
      build(ctx,out){ mel.forEach((iv,k)=>{ const u=k===mel.length-1; voz(ctx,out,est,hz(base+iv),0.005+k*t,u?ult:t*0.85,0.7);
        if(u) [-8,-5].forEach(h=>voz(ctx,out,est,hz(base+iv+h),0.005+k*t,ult,0.4,{onda:"triangle"})); }); } }; },
  pulo:(r,est)=>{ const base=r.i(57,66), sobe=r.i(9,16), d=r.n(0.14,0.24);
    return { dur:d*2.6+0.4, info:`glissando de ${nomeNota(base)} subindo ${sobe} semitons · ${Math.round(d*1000)} ms`,
      build(ctx,out){ voz(ctx,out,est,hz(base),0.005,d,0.8,{ate:hz(base+sobe),onda:r.p(["square","triangle"])}); } }; },
  clique:(r,est)=>{ const m=r.i(76,88), d=r.n(0.025,0.05);
    return { dur:0.35, info:`toque curto em ${nomeNota(m)} · ${Math.round(d*1000)} ms`,
      build(ctx,out){ voz(ctx,out,est,hz(m),0.005,d,0.7,{onda:"triangle"}); ruido(ctx,out,r,0.005,0.012,0.15,"highpass",5000); } }; },
  pop:(r,est)=>{ const f0=r.n(260,420), f1=f0*r.n(2.2,3.4), d=r.n(0.05,0.09);
    return { dur:0.35, info:`bolha de ${Math.round(f0)} a ${Math.round(f1)} Hz`,
      build(ctx,out){ osc(ctx,out,"sine",f0,f1,0.005,d,0.9,0.003); } }; },
  whoosh:(r,est)=>{ const d=r.n(0.3,0.55), sobe=r.c(0.6), a=r.n(350,700), b=r.n(2800,5200);
    return { dur:d+0.4, info:`varredura de ruído ${sobe?"subindo":"descendo"} · ${Math.round(d*1000)} ms`,
      build(ctx,out){ ruido(ctx,out,r,0.005,d,0.8,"bandpass",sobe?a:b,sobe?b:a,1.4,d*0.45); } }; }
};
/* ---- Compositor de trilhas ---- */
const MODOS = { maior:[0,2,4,5,7,9,11], menor:[0,2,3,5,7,8,10], dorico:[0,2,3,5,7,9,10], mixolidio:[0,2,4,5,7,9,10], lidio:[0,2,4,6,7,9,11] };
// progs = graus da escala (0 = I, 3 = IV, 4 = V, 5 = vi); bateria e dens vão de 0 a 1
const HUMORES = {
  alegre:  { modos:["maior"], bpm:[104,126], progs:[[0,4,5,3],[0,3,4,0],[0,5,3,4],[0,3,0,4]], bateria:0.8, dens:0.75 },
  calmo:   { modos:["maior","lidio"], bpm:[68,88], progs:[[0,3,0,4],[0,5,3,0],[0,2,3,0]], bateria:0.15, dens:0.4 },
  aventura:{ modos:["mixolidio","maior"], bpm:[112,134], progs:[[0,6,3,0],[0,4,5,3],[0,3,6,0]], bateria:1, dens:0.8 },
  misterio:{ modos:["dorico","menor"], bpm:[78,98], progs:[[0,3,0,4],[0,5,0,6],[0,2,3,0]], bateria:0.35, dens:0.5 },
  vitoria: { modos:["maior"], bpm:[120,138], progs:[[3,4,0,0],[0,3,4,0]], bateria:0.9, dens:0.85 },
  retrofuturo:{ modos:["lidio","maior"], bpm:[92,104], progs:[[0,3,0,4],[0,1,3,0],[0,5,3,4]], bateria:0.5, dens:0.55 },
  jazz:    { modos:["dorico","mixolidio"], bpm:[84,100], progs:[[1,4,0,0],[0,5,1,4],[1,4,0,5]], bateria:0.3, dens:0.55 },
  pastoral:{ modos:["maior"], bpm:[100,114], progs:[[0,3,4,0],[0,5,3,4],[0,3,0,4]], bateria:0.3, dens:0.7 },
  luta:    { modos:["menor","dorico"], bpm:[128,140], progs:[[0,5,6,4],[0,6,5,4],[0,0,5,6]], bateria:1, dens:0.8 }
};
const RITMOS = [[4,4],[2,2,4],[4,2,2],[3,3,2],[2,2,2,2],[3,1,2,2],[2,1,1,2,2],[1,1,2,2,2],[1,1,2,1,1,2],[2,1,1,1,1,2],[1,1,1,1,2,2]]; // em colcheias, somando 8
function compor(item,r,est){
  const H=HUMORES[item.humor]||HUMORES.alegre, modoNome=item.modo||r.p(H.modos), modo=MODOS[modoNome]||MODOS.maior;
  const fx=item.bpm||H.bpm, bpm=Math.round(r.n(fx[0],fx[1])), tonica=item.tom??r.i(55,64);
  const n=item.compassos||8, loop=item.loop!==false, col=60/bpm/2;
  const prog=r.p(H.progs), forma=r.p([["A","B","A","C"],["A","A","B","C"],["A","B","C","B"]]);
  const nota=d=>tonica+modo[((d%7)+7)%7]+12*Math.floor(d/7);
  const alvo=2+H.dens*5, pool=RITMOS.filter(p=>Math.abs(p.length-alvo)<=1.6), pPausa=est==="eletronica"?0.14:0.06;
  const frases={}, frase=L=>frases[L]||(frases[L]=[0,1].map(()=>{ const rit=r.p(pool); return { rit, pas:rit.map(()=>r.p([-2,-1,-1,0,1,1,2])), pausa:rit.map(()=>r.c(pPausa)) }; }));
  const ev=[], acordes=[]; let pos=r.p([0,2,4]);
  for(let k=0;k<n;k++){
    const ult=k===n-1, g=(ult&&!loop)?0:prog[k%prog.length], ac=[g,g+2,g+4]; acordes.push(g);
    const perto=(d,tons)=>{ let m=d,bd=99; for(let o=-7;o<=14;o+=7) for(const c of tons){ const x=c+o; if(Math.abs(x-d)<bd){ bd=Math.abs(x-d); m=x; } } return m; };
    const f=ult?{ rit:r.p([[2,2,4],[4,4],[3,1,4]]), pas:[1,-1,0], pausa:[] }:frase(forma[Math.floor(k/2)%forma.length])[k%2];
    let c=0;
    f.rit.forEach((d,i)=>{
      pos+=f.pas[i]||0; if(c%4===0) pos=perto(pos,ac);
      if(ult&&i===f.rit.length-1) pos=perto(pos,loop?ac:[0]);
      if(pos>9) pos-=7; if(pos<-2) pos+=7;
      if(!f.pausa[i]) ev.push({ t:(k*8+c)*col, d:d*col, m:nota(pos)+12, c });
      c+=d;
    });
  }
  const total=n*8*col, arp=r.p([[0,1,2,1],[0,2,1,2],[0,1,2,0]]), bat=H.bateria*(est==="instrumental"?0.5:1);
  return { canais:2, dur:total+2.5, loopLen:loop?total:0, eco:col*1.5,
    info:`${nomeNota(tonica)} ${modoNome} · ${bpm} bpm · ${n} compassos${loop?" · loop":""}`,
    build(ctx,out,r){
      const pan=v=>{ const p=ctx.createStereoPanner(); p.pan.value=v; p.connect(out); return p; }, mel=pan(0.15), har=pan(-0.3);
      const sw=item.swing?col*0.3:0, tempo=(t,i)=>t+(i%2?sw:0);
      if(item.crescendo){ out.gain.setValueAtTime(0.55,0); out.gain.linearRampToValueAtTime(1,total*0.95); }
      if(!item.soBase) ev.forEach(e=>voz(ctx,mel,est,hz(e.m),tempo(e.t,e.c),e.d*(item.humor==="pastoral"?0.45:0.92),0.55));
      if(item.zumbido){ const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=320; const zg=ctx.createGain(); zg.gain.value=0.07; lp.connect(zg); zg.connect(out);
        [-6,6].forEach(dt=>{ const z=ctx.createOscillator(); z.type="sawtooth"; z.frequency.value=hz(tonica-24); z.detune.value=dt; z.connect(lp); z.start(0); z.stop(total+0.1); }); }
      acordes.forEach((g,k)=>{
        const tb=k*8*col, ac=item.setima?[g,g+2,g+4,g+6]:[g,g+2,g+4]; let bm=nota(g)-12; if(bm>54) bm-=12;
        if(item.walking) [0,2,4,5].forEach((d,j)=>{ let m=nota(g+d)-12; if(m>54) m-=12; voz(ctx,out,est,hz(m),tb+j*2*col,col*1.8,0.6,{onda:"triangle"}); });
        else (bat>=0.6&&est!=="instrumental"||item.soBase?[0,2,4,6]:[0,4]).forEach(i=>voz(ctx,out,est,hz(bm),tb+i*col,col*1.7,0.6,{onda:"triangle"}));
        if(item.bips) [3,7].forEach(i=>{ if(r.c(0.55)) osc(ctx,har,"square",hz(tonica+24+modo[r.i(0,6)]),0,tb+i*col,0.07,0.07,0.002); });
        if(item.soBase){}
        else if(est==="instrumental"){ ac.forEach(d=>osc(ctx,har,"sine",hz(nota(d)),0,tb,8*col*1.1,0.1,0.12));
          if(H.dens>0.6) [0,2,4,6].forEach((i,j)=>voz(ctx,har,est,hz(nota(ac[arp[j]])),tb+i*col,col*1.6,0.16)); }
        else for(let i=0;i<8;i++) voz(ctx,har,est,hz(nota(ac[arp[i%4]])+(est==="eletronica"?12:0)),tb+i*col,col*0.8,0.22,{onda:"triangle"});
        if(item.perc==="madeira"){ for(let i=0;i<8;i++){ const t=tb+i*col; // blocos de madeira e a rodinha
            if(i===0||i===4) osc(ctx,out,"sine",420,300,t,0.08,0.45,0.002);
            if(i===2||i===6||(i===7&&k%2)) osc(ctx,out,"sine",1050,880,t,0.05,0.3,0.001);
            if(i%2) ruido(ctx,out,r,t,0.025,0.06,"bandpass",3200,0,3,0.001); } }
        else for(let i=0;i<8;i++){ const t=tempo(tb+i*col,i), mais=item.crescendo&&k>=n/2;
          if(mais&&i%2) ruido(ctx,out,r,t,0.03,0.07,"highpass",7500,0,1,0.002);
          if(bat>=0.25&&(i===0||i===4||(bat>=0.9&&i===5&&k%2))) osc(ctx,out,"sine",150,45,t,0.14,0.7,0.002);
          if(bat>=0.6&&(i===2||i===6)) ruido(ctx,out,r,t,0.11,0.28,"bandpass",1900,0,0.8,0.002);
          if(bat>=0.25&&(i%2===0||bat>=0.6)) ruido(ctx,out,r,t,0.035,0.09,"highpass",7000,0,1,0.002);
          else if(bat>0&&bat<0.25&&(i===2||i===6)) ruido(ctx,out,r,t,0.06,0.05,"highpass",6000,0,1,0.01);
        }
      });
    } };
}
/* ---- Renderização e WAV ---- */
async function renderizar(item,seed){
  const r=R(seed), est=item.estilo||"instrumental";
  const plano=item.tipo==="musica"?compor(item,r,est):(RECEITAS[item.receita]||RECEITAS.acerto)(r,est,item);
  const ctx=new OfflineAudioContext(plano.canais||1,Math.ceil(SR*plano.dur),SR), out=ctx.createGain(); out.connect(ctx.destination);
  if(est==="eletronica"){ const d=ctx.createDelay(1.5), fb=ctx.createGain(), w=ctx.createGain(); d.delayTime.value=Math.min(plano.eco||0.19,1.4); fb.gain.value=0.3; w.gain.value=0.28;
    out.connect(d); d.connect(fb); fb.connect(d); d.connect(w); w.connect(ctx.destination); }
  plano.build(ctx,out,r);
  return { buf:finalizar(await ctx.startRendering(),plano), info:plano.info };
}
function finalizar(buf,plano){
  const nc=buf.numberOfChannels, src=[...Array(nc)].map((_,c)=>buf.getChannelData(c)); let len=buf.length;
  if(plano.loopLen){ // dobra a cauda sobre o início para o loop fechar sem emenda
    const n=Math.round(plano.loopLen*SR);
    src.forEach((d,c)=>{ const o=new Float32Array(n); o.set(d.subarray(0,n)); for(let i=n;i<d.length;i++) o[(i-n)%n]+=d[i]; src[c]=o; }); len=n;
  } else { // corta o silêncio final e aplica um fade curto
    let fim=0; src.forEach(d=>{ for(let i=d.length-1;i>fim;i--) if(Math.abs(d[i])>0.0008){ fim=i; break; } });
    len=Math.min(len,fim+Math.round(SR*0.03)); const fd=Math.round(SR*0.01);
    src.forEach((d,c)=>{ const o=d.slice(0,len); for(let i=0;i<fd&&i<len;i++) o[len-1-i]*=i/fd; src[c]=o; });
  }
  let pico=0; src.forEach(d=>{ for(let i=0;i<d.length;i++){ const a=Math.abs(d[i]); if(a>pico) pico=a; } });
  const gan=pico>0?0.89/pico:1, sai=new AudioBuffer({ length:len, numberOfChannels:nc, sampleRate:SR });
  src.forEach((d,c)=>{ const o=sai.getChannelData(c); for(let i=0;i<len;i++) o[i]=d[i]*gan; });
  return sai;
}
function wav(buf){ // WAV PCM 16 bits
  const nc=buf.numberOfChannels, n=buf.length, v=new DataView(new ArrayBuffer(44+n*nc*2)), s=(o,t)=>{ for(let i=0;i<t.length;i++) v.setUint8(o+i,t.charCodeAt(i)); };
  s(0,"RIFF"); v.setUint32(4,36+n*nc*2,true); s(8,"WAVEfmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,nc,true);
  v.setUint32(24,SR,true); v.setUint32(28,SR*nc*2,true); v.setUint16(32,nc*2,true); v.setUint16(34,16,true); s(36,"data"); v.setUint32(40,n*nc*2,true);
  const ch=[...Array(nc)].map((_,c)=>buf.getChannelData(c)); let o=44;
  for(let i=0;i<n;i++) for(let c=0;c<nc;c++){ const x=Math.max(-1,Math.min(1,ch[c][i])); v.setInt16(o,x<0?x*32768:x*32767,true); o+=2; }
  return new Blob([v],{type:"audio/wav"});
}

/* ============ ITENS (parâmetros da página de revisão) ============ */
export const ITENS_AUDIO = [
    { id:"mus_estacao_loop", tipo:"musica", humor:"retrofuturo", estilo:"eletronica", compassos:8, loop:true, bips:true, nome:"Estação", nomeEn:"Station",
      descPt:"Loop calmo e retrofuturista, com bipes do MetalgabuTRON no ritmo.", descEn:"Calm retro-futuristic loop with robot beeps in the groove.",
      tags:["loop","music","game","retro-futuristic","synth","calm","robot","menu"], variacoes:3 },
    { id:"mus_labirinto_loop", tipo:"musica", humor:"alegre", estilo:"instrumental", compassos:8, loop:true, perc:"madeira", bpm:[108,120], nome:"Labirinto do Fred", nomeEn:"Fred's Maze",
      descPt:"Leve e saltitante, com percussão de madeira (a rodinha do hamster).", descEn:"Light bouncy loop with wooden percussion, like a hamster wheel.",
      tags:["loop","music","game","marimba","wood","playful","puzzle","kids"], variacoes:3 },
    { id:"mus_nave_loop", tipo:"musica", humor:"aventura", estilo:"retro", compassos:8, loop:true, bpm:[112,124], nome:"Nave do MetalgabuTRON", nomeEn:"MetalgabuTRON's Ship",
      descPt:"Chiptune espacial com arpejos.", descEn:"Space chiptune loop with arpeggios.",
      tags:["loop","music","game","chiptune","8-bit","space","arpeggio"], variacoes:3 },
    { id:"mus_novelo_loop", tipo:"musica", humor:"jazz", estilo:"instrumental", compassos:8, loop:true, swing:true, setima:true, walking:true, nome:"Novelo do Gojo", nomeEn:"Gojo's Yarn",
      descPt:"Jazz preguiçoso, com balanço, acordes com sétima e baixo caminhando.", descEn:"Lazy swing jazz loop with seventh chords and a walking bass.",
      tags:["loop","music","game","jazz","swing","lazy","cat","piano"], variacoes:3 },
    { id:"mus_abelha_loop", tipo:"musica", humor:"pastoral", estilo:"instrumental", compassos:8, loop:true, zumbido:true, nome:"Abelha do para", nomeEn:"The Bee's Loop",
      descPt:"Pastoral alegre, notas curtas como pizzicato e um zumbido grave.", descEn:"Cheerful pastoral loop with plucked notes and a low buzzing drone.",
      tags:["loop","music","game","pastoral","pizzicato","bee","nature","happy"], variacoes:3 },
    { id:"mus_banda_base", tipo:"musica", humor:"alegre", estilo:"retro", compassos:4, loop:true, soBase:true, bpm:[96,108], nome:"Banda do Papi (base)", nomeEn:"Papi's Band (backing)",
      descPt:"Só bateria e baixo, bem discreto, para não brigar com as notas do aluno.", descEn:"Drums and bass only, discreet backing loop under player-made melodies.",
      tags:["loop","music","game","backing-track","drums","bass","minimal"], variacoes:3 },
    { id:"mus_arena_loop", tipo:"musica", humor:"luta", estilo:"eletronica", compassos:8, loop:true, crescendo:true, nome:"Arena dos robôs", nomeEn:"Robot Arena",
      descPt:"Eletrônica de luta, com a tensão crescendo ao longo do loop.", descEn:"Electronic battle loop with rising tension.",
      tags:["loop","music","game","electronic","battle","robots","tension","action"], variacoes:3 },
    { id:"mus_final_creditos", tipo:"musica", humor:"vitoria", estilo:"eletronica", compassos:12, loop:true, bips:true, bpm:[112,124], nome:"Créditos", nomeEn:"Credits",
      descPt:"Versão festiva do clima da estação, para a cena final e os créditos.", descEn:"Festive version of the station mood for the ending and credits.",
      tags:["loop","music","game","credits","ending","festive","synth"], variacoes:3 },
    { id:"mus_fase_completa", tipo:"sfx", receita:"estrelas", estilo:"instrumental", nome:"Fase completa", nomeEn:"Level complete",
      descPt:"Jingle de 2 s; no jogo ganha uma nota a mais por estrela (aqui, a versão com 3 estrelas).", descEn:"2-second jingle; one extra note per star earned (3-star version).",
      tags:["jingle","game","level-complete","stars","success","ui"], variacoes:3 },
    { id:"mus_jogo_completo", tipo:"sfx", receita:"conquista", estilo:"instrumental", nome:"Jogo completo", nomeEn:"Game complete", variacoes:4,
      descPt:"Comemoração de ~4 s quando a fase 8 é concluída e o selo é ganho: sinos e um acorde que abre, sem timbre de videogame áspero.", descEn:"About 4-second celebration with soft bells and a blooming chord for finishing a game.",
      tags:["fanfare","game","victory","badge","success","bells","jingle"] },
    { id:"mus_modulo_novo", tipo:"sfx", receita:"eletrica", estilo:"eletronica", nome:"Módulo novo", nomeEn:"Module unlocked",
      descPt:"Ligação elétrica subindo: um módulo da estação acende.", descEn:"Rising electric power-up: a station module lights up.",
      tags:["power-up","game","electric","unlock","sci-fi","ui"], variacoes:3 }
];
export { renderizar };
