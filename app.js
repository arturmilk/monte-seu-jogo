/* Montaggio · Monte o seu jogo — lógica do jogo (carregado por index.html) */
'use strict';
// Não deixa o jogo ser aberto dentro de outro site (clickjacking).
if (window.top !== window.self) { try { window.top.location = window.location.href; } catch (e) { document.documentElement.innerHTML = ''; } }
const C = window.MTG_CONFIG;
const ART = window.MTG_ART || {};
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function I(name, cls=''){
  const body = (window.ICONS||{})[name] || '';
  return `<svg class="ic ${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
const h = html => { const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild; };

/* ===== Estado das escolhas ===== */
const S = { negocio:null, nome:'', cor:C.colors[0].hex, corNome:C.colors[0].name, cor2:C.colors[2].hex, cor2Nome:C.colors[2].name, mascote:C.mascotDefault, mascoteCor:'#FFC21A', mascoteCorNome:'Amarelo', modo:null, objetivo:null, best:0, last:0 };
const KEY = C.storageKey;
const store = {
  get(){ try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ return {}; } },
  set(o){ try{ localStorage.setItem(KEY, JSON.stringify(Object.assign(store.get(), o))); }catch(e){} }
};
try{ if(C.allowResetParam && new URLSearchParams(location.search).get('reset')==='1'){ localStorage.removeItem(KEY); } }catch(e){}
/* Texto livre só aceita letras (com acento), números, espaço e . , & ' ! - (nada de tags, código ou símbolos) */
const cleanText = (v, max) => String(v ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .,&'!\-]/gu, '').replace(/\s+/g, ' ').slice(0, max);
const isHex = v => typeof v === 'string' && /^#[0-9A-F]{6}$/i.test(v);
// o que vem do localStorage também é conferido (alguém pode ter mexido)
(() => { const e = store.get().escolhas || {}, d = { ...S };
  Object.assign(S, e);
  S.nome = cleanText(S.nome, C.nameMax).trim();
  for(const k of ['cor','cor2','mascoteCor']) if(!isHex(S[k])) S[k] = d[k];
  for(const k of ['corNome','cor2Nome','mascoteCorNome']) S[k] = cleanText(S[k], 40);
  S.best = Math.max(0, Math.floor(+S.best) || 0); S.last = Math.max(0, Math.floor(+S.last) || 0);
})();
let demoUsed = +store.get().demoUsed || 0;          // segundos de partida já usados
const demoLeft = () => Math.max(0, C.demoSeconds - demoUsed);
const neg = () => C.businesses.find(b=>b.id===S.negocio) || C.businesses[0];
const modo = () => C.modes.find(m=>m.id===S.modo) || C.modes[0];
const obj = () => C.goals.find(g=>g.id===S.objetivo) || C.goals[0];
function saveChoices(){ store.set({ escolhas:{negocio:S.negocio,nome:S.nome,cor:S.cor,corNome:S.corNome,mascote:S.mascote,cor2:S.cor2,cor2Nome:S.cor2Nome,mascoteCor:S.mascoteCor,mascoteCorNome:S.mascoteCorNome,modo:S.modo,objetivo:S.objetivo,best:S.best,last:S.last} }); }
const masc = () => MASCOTES.LIST.find(m=>m.id===S.mascote) || MASCOTES.LIST[0];
const mascURL = () => MASCOTES.url(masc().id, S.mascoteCor);
/* Falas do mascote: troca {nome}, {mascote}, {premio}, {vantagem} */
function fala(t){ return String(t).replace(/\{nome\}/g, S.nome||'sua loja').replace(/\{mascote\}/g, masc().name).replace(/\{premio\}/g, neg().prize).replace(/\{vantagem\}/g, neg().perk); }
const pickLine = k => { const a = C.mascotLines[k]; return fala(Array.isArray(a) ? a[Math.floor(Math.random()*a.length)] : a); };
function mascHTML(txt, cls='ovm'){ return `<div class="${cls}"><img src="${mascURL()}" alt="Mascote ${esc(masc().name)}"><div class="bubble">${esc(txt)}</div></div>`; }

/* Cor escolhida → texto legível em cima dela */
function lum(hex){ const n=parseInt(hex.slice(1),16); const c=[n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);}); return .2126*c[0]+.7152*c[1]+.0722*c[2]; }
function hexToHsv(hex){ const [r,g,b] = [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255), mx = Math.max(r,g,b), mn = Math.min(r,g,b), d = mx-mn;
  let h = 0; if(d){ h = mx===r ? ((g-b)/d)%6 : mx===g ? (b-r)/d+2 : (r-g)/d+4; h *= 60; if(h<0) h += 360; } return [h, mx ? d/mx : 0, mx]; }
function hsvToHex(h, s, v){ const f = n => { const k = (n + h/60) % 6; return v - v*s*Math.max(0, Math.min(k, 4-k, 1)); };
  return '#' + [f(5), f(3), f(1)].map(x => Math.round(x*255).toString(16).padStart(2,'0')).join('').toUpperCase(); }
const onColor = hex => lum(hex) > .33 ? '#121212' : '#F3EEE4';
function applyColor(){ const d = document.documentElement.style; d.setProperty('--cor', S.cor); d.setProperty('--cor-txt', onColor(S.cor)); d.setProperty('--cor2', S.cor2); d.setProperty('--cor2-txt', onColor(S.cor2)); }
applyColor();

function waLink(){
  const msg = C.whatsappMessage
    .replace('{empresa}', S.nome || 'meu negócio').replace('{negocio}', neg().name)
    .replace('{cor}', (S.corNome || S.cor) + ' + ' + (S.cor2Nome || S.cor2)).replace('{mascote}', masc().name + ' (' + (S.mascoteCorNome||S.mascoteCor) + ')').replace('{modalidade}', modo().name)
    .replace('{objetivo}', obj().name).replace('{pontos}', S.best||0);
  return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg);
}
function waCTA(title='Quero o meu jogo de verdade', sub='Chama a Montaggio no WhatsApp', pulse=true){
  return `<a class="wa${pulse?' pulse':''}" href="${esc(waLink())}" target="_blank" rel="noopener" data-wa>
    <span class="wi">${I('message-circle')}</span><span><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="ar">${I('arrow-right')}</span></a>`;
}
function tip(txt){ return `<div class="tip"><span class="m">m</span><p><span class="mono">Como funciona na Montaggio</span>${txt}</p></div>`; }


/* ===== Efeitos sonoros (WebAudio sintetizado, sem arquivos, sem música de fundo) ===== */
const SFX = (() => {
  let ac = null, out = null, muted = !!store.get().mudo;
  const ctxA = () => { if(!ac){ const A = window.AudioContext || window.webkitAudioContext; if(!A) return null; ac = new A(); out = ac.createGain(); out.gain.value = C.soundVolume ?? .5; out.connect(ac.destination); } if(ac.state === 'suspended') ac.resume(); return ac; };
  // um "blip": oscilador com envelope curto
  const tone = (f, d=.08, type='sine', v=.35, at=0, f2) => {
    const a = ctxA(); if(!a || muted) return; const t = a.currentTime + at;
    const o = a.createOscillator(), g = a.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, t); if(f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02);
  };
  const noise = (d=.12, v=.2, at=0, hp=1200) => {
    const a = ctxA(); if(!a || muted) return; const t = a.currentTime + at;
    const b = a.createBuffer(1, Math.ceil(a.sampleRate*d), a.sampleRate), ch = b.getChannelData(0);
    for(let i=0;i<ch.length;i++) ch[i] = (Math.random()*2-1) * (1 - i/ch.length);
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v; src.buffer = b;
    src.connect(f); f.connect(g); g.connect(out); src.start(t);
  };
  const P = {
    tap:     () => tone(660, .05, 'triangle', .22),
    select:  () => { tone(523, .07, 'triangle', .25); tone(784, .09, 'triangle', .22, .05); },
    next:    () => { noise(.09, .06, 0, 2500); tone(392, .08, 'sine', .18, 0, 620); },
    back:    () => tone(620, .08, 'sine', .18, 0, 392),
    key:     () => tone(1200 + Math.random()*300, .025, 'square', .05),
    color:   () => { tone(880, .06, 'sine', .2); tone(1320, .08, 'sine', .12, .03); },
    pop:     () => tone(300, .12, 'sine', .3, 0, 900),
    start:   () => [523, 659, 784, 1047].forEach((f,i) => tone(f, .12, 'triangle', .22, i*.07)),
    gain:    (k=0) => tone(700 * Math.pow(1.06, Math.min(12, k)), .07, 'triangle', .22),
    rare:    () => [880, 1109, 1319, 1760].forEach((f,i) => tone(f, .1, 'sine', .2, i*.05)),
    hurt:    () => { tone(220, .18, 'sawtooth', .12, 0, 110); noise(.08, .08, 0, 400); },
    jump:    () => tone(330, .14, 'sine', .22, 0, 760),
    drop:    () => { tone(180, .1, 'sine', .3, 0, 90); noise(.05, .06, 0, 800); },
    perfect: () => { tone(988, .08, 'triangle', .2); tone(1319, .14, 'triangle', .2, .06); },
    buy:     () => { tone(1319, .06, 'square', .08); tone(1760, .12, 'square', .08, .06); },
    end:     () => [784, 659, 523, 659, 1047].forEach((f,i) => tone(f, .14, 'triangle', .2, i*.09)),
    lock:    () => { tone(440, .1, 'triangle', .18); tone(330, .16, 'triangle', .18, .1); }
  };
  return {
    play(n, a){ try { if(!muted && P[n]) P[n](a); } catch(e){} },
    get muted(){ return muted; },
    toggle(){ muted = !muted; store.set({mudo:muted}); if(!muted) P.select(); return muted; }
  };
})();
const sndBtn = $('#snd');
const paintSnd = () => { sndBtn.innerHTML = I(SFX.muted ? 'volume-x' : 'volume-2'); sndBtn.setAttribute('aria-label', SFX.muted ? 'Ligar o som' : 'Desligar o som'); };
sndBtn.addEventListener('click', e => { e.stopPropagation(); SFX.toggle(); paintSnd(); }); paintSnd();
// toque padrão em qualquer botão (os botões com som próprio marcam data-sfx)
document.addEventListener('pointerdown', e => { const b = e.target.closest('button, a.btn, label.custom'); if(!b || b===sndBtn || b.closest('#ctr') || b.hasAttribute('data-sfx')) return; SFX.play('tap'); }, true);

/* ===== Motor de telas (mesmo esquema do jogo da Domi) ===== */
const stage = $('#stage');
let step = 0; const hist = []; let lastGo = 0;
const STEPS = [
  { pct:0,   render:R_intro, noTop:true },
  { pct:14,  render:R_negocio },
  { pct:28,  render:R_nome },
  { pct:42,  render:R_mascote },
  { pct:57,  render:R_cor },
  { pct:71,  render:R_modo },
  { pct:86,  render:R_objetivo },
  { pct:100, render:R_pronto }
];
function go(i, isBack){
  if(!isBack && i!==step && i>0) hist.push(step);
  if(i!==step) SFX.play(isBack ? 'back' : 'next');
  lastGo = Date.now(); step = i; const s = STEPS[i];
  stage.scrollTop = 0; stage.innerHTML = '';
  const w = document.createElement('div'); w.className = 'screen'; stage.appendChild(w);
  $('#top').classList.toggle('on', !s.noTop);
  $('#barFill').style.width = s.pct + '%'; $('#pct').textContent = s.pct + '%';
  $('#back').hidden = i<=1;
  s.render(w);
  fitObs.disconnect(); fitObs.observe(w); fit();
}
function next(){ if(Date.now()-lastGo < 350) return; go(step+1); }
function back(){ const p = hist.pop(); if(p!=null) go(p, true); }
$('#back').innerHTML = I('arrow-left'); $('#back').onclick = back;
/* Cabe na tela sem rolar: se faltar espaço, a tela diminui um pouco (até 82%) */
function fit(){
  const w = stage.querySelector('.screen'); if(!w) return;
  w.style.zoom = '';
  const o = stage.scrollHeight - stage.clientHeight;
  if(o > 0){
    const cs = getComputedStyle(stage), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    w.style.zoom = Math.max(.82, Math.floor(((stage.clientHeight-pad-2)/(stage.scrollHeight-pad))*1000)/1000);
  }
}
const fitObs = new ResizeObserver(() => requestAnimationFrame(fit));
addEventListener('resize', () => requestAnimationFrame(fit));

function R_intro(w){
  w.className += ' intro';
  w.innerHTML = `<div class="logo">montaggio<sup>®</sup></div>
  <div class="hero"><span class="k mono">${I('gamepad-2')} Monte o seu jogo</span>
    <h1 style="margin-top:12px">Em 2 minutos você vai entender a <span class="or">magia</span> da Montaggio.</h1>
  </div>
  <div class="ticker mono"><div>compra ✺ joga ✺ consome ✺ volta ✺ compra ✺ joga ✺ consome ✺ volta ✺ compra ✺ joga ✺ consome ✺ volta ✺ compra ✺ joga ✺ consome ✺ volta ✺&nbsp;</div></div>
  <div class="trio">${[['gato','#FF4B1F'],['robo','#2A3CFF'],['sacola','#FF4B1F'],['atendente','#2A3CFF']].map(([id,c])=>`<img src="${MASCOTES.url(id,c,240)}" alt="">`).join('')}</div>
  <div class="spacer"></div>
  <button class="btn" id="go"><span>Montar meu jogo</span><span class="dot">${I('arrow-right')}</span></button>`;
  w.querySelector('#go').onclick = () => go(1);
}

function R_negocio(w){
  w.innerHTML = `<span class="k mono">${I('store')} 1 · Seu negócio</span>
  <h2>Qual é o seu negócio?</h2>
  <div class="grid">${C.businesses.map(b=>`<button data-sfx class="opt${S.negocio===b.id?' on':''}" data-id="${b.id}"><span class="ck">${I('zap')}</span><span class="oi">${I(b.icon)}</span><b>${esc(b.name)}</b></button>`).join('')}</div>`;
  w.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    S.negocio = b.dataset.id; saveChoices(); SFX.play('select');
    w.querySelectorAll('.opt').forEach(x=>x.classList.toggle('on', x===b));
    setTimeout(next, 260);
  });
}

function R_nome(w){
  w.innerHTML = `<span class="k mono">${I('tag')} 2 · O nome</span>
  <h2>Como chama o seu negócio?</h2>
  <input class="field" id="nm" maxlength="${C.nameMax}" placeholder="Ex.: Padaria do Bairro" autocomplete="organization" autocapitalize="words" spellcheck="false" value="${esc(S.nome)}">
  <div class="err" id="er"></div>
  <div class="brand"><span class="bi">${I(neg().icon)}</span><span><b id="pv">${esc(S.nome||'Seu negócio')}</b><small class="mono">${esc(neg().name)}</small></span></div>
  <button class="btn" id="ok"><span>Continuar</span><span class="dot">${I('arrow-right')}</span></button>`;
  const f = w.querySelector('#nm'), pv = w.querySelector('#pv');
  const clean = v => cleanText(v, C.nameMax);
  // limpa na hora (digitação, colar, arrastar): o que não é permitido nem entra no campo
  f.oninput = () => { const c = clean(f.value); if(c !== f.value){ const pos = Math.max(0, (f.selectionStart||c.length) - (f.value.length - c.length)); f.value = c; try{ f.setSelectionRange(pos, pos); }catch(e){} }
    SFX.play('key'); pv.textContent = c.trim() || 'Seu negócio'; w.querySelector('#er').textContent=''; };
  f.addEventListener('drop', e => e.preventDefault());
  const ok = () => {
    const v = clean(f.value).trim();
    if(v.length < 2){ w.querySelector('#er').textContent = 'Escreva o nome do negócio (pelo menos 2 letras).'; f.focus(); return; }
    S.nome = v; saveChoices(); f.blur(); next();
  };
  f.onkeydown = e => { if(e.key==='Enter') ok(); };
  w.querySelector('#ok').onclick = ok;
}

function R_cor(w){
  let alvo = 1;   // 1 = principal, 2 = secundária
  const sel = () => alvo===1 ? S.cor : S.cor2;
  w.innerHTML = `<span class="k mono">${I('palette')} 4 · As cores</span>
  <h2>Quais são as cores da sua marca?</h2>
  <div class="brand duo"><span class="bi">${I(neg().icon)}</span><span><b>${esc(S.nome||'Seu negócio')}</b><small class="mono" id="cn"></small></span></div>
  <div class="tabs" role="tablist"><button data-sfx data-t="1" class="on"><i class="dotc" id="d1"></i>Principal</button><button data-sfx data-t="2"><i class="dotc" id="d2"></i>Secundária</button></div>
  <div class="sw">${C.colors.map(c=>`<button data-sfx style="background:${c.hex};color:${onColor(c.hex)}" data-hex="${c.hex}" data-n="${esc(c.name)}" aria-label="${esc(c.name)}"></button>`).join('')}</div>
  <button data-sfx class="morecor" id="more"><i class="rb"></i><span>Escolher outra cor</span><i class="cur" id="curc"></i></button>
  <div class="picker" id="pk" hidden>
    <div class="sv" id="sv"><i class="hd" id="svh"></i></div>
    <div class="hue" id="hue"><i class="hd" id="hueh"></i></div>
  </div>
  <button class="btn" id="ok"><span>Continuar</span><span class="dot">${I('arrow-right')}</span></button>`;
  const paint = () => {
    w.querySelector('#cn').textContent = (S.corNome||'') + ' + ' + (S.cor2Nome||'');
    w.querySelector('#d1').style.background = S.cor; w.querySelector('#d2').style.background = S.cor2;
    w.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', +b.dataset.t===alvo));
    w.querySelectorAll('.sw button').forEach(b=>{ const hx=b.dataset.hex.toUpperCase(); const on = hx===sel(); const other = hx===(alvo===1?S.cor2:S.cor);
      b.classList.toggle('on',on); b.innerHTML = on ? I('zap') : other ? `<span class="mono" style="font-size:11px">${alvo===1?'2ª':'1ª'}</span>` : ''; });
    w.querySelector('#curc').style.background = sel();
  };
  const pick = (hex, name) => {
    if(alvo===1){ S.cor = hex.toUpperCase(); S.corNome = name; } else { S.cor2 = hex.toUpperCase(); S.cor2Nome = name; }
    applyColor(); saveChoices(); SFX.play('color'); paint();
  };
  // espectro: quadrado de saturação/brilho + barra de matiz, só arrastando (sem digitar nada)
  const pk = w.querySelector('#pk'), sv = w.querySelector('#sv'), hue = w.querySelector('#hue');
  let H = 0, Sa = 1, V = 1, lastSnd = 0;
  const loadHSV = () => { [H, Sa, V] = hexToHsv(sel()); drawPk(); };
  const drawPk = () => {
    sv.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${H},100%,50%))`;
    const svh = w.querySelector('#svh'); svh.style.left = (Sa*100)+'%'; svh.style.top = ((1-V)*100)+'%'; svh.style.background = hsvToHex(H,Sa,V);
    const hh = w.querySelector('#hueh'); hh.style.left = (H/360*100)+'%'; hh.style.background = `hsl(${H},100%,50%)`;
  };
  const apply = () => { drawPk(); const hx = hsvToHex(H,Sa,V);
    if(alvo===1){ S.cor = hx; S.corNome = 'Personalizada'; } else { S.cor2 = hx; S.cor2Nome = 'Personalizada'; }
    applyColor(); saveChoices(); paint(); const t = Date.now(); if(t - lastSnd > 90){ lastSnd = t; SFX.play('key'); } };
  const drag = (el, fn) => { el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); fn(e); const mv = ev => fn(ev), up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); SFX.play('color'); }; el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }); };
  const rel = (el, e) => { const r = el.getBoundingClientRect(), z = parseFloat(w.style.zoom) || 1; return [Math.max(0, Math.min(1, (e.clientX/z - r.left/z) / (r.width/z))), Math.max(0, Math.min(1, (e.clientY/z - r.top/z) / (r.height/z)))]; };
  drag(sv, e => { const [x, y] = rel(sv, e); Sa = x; V = 1 - y; apply(); });
  drag(hue, e => { const [x] = rel(hue, e); H = Math.min(359.9, x*360); apply(); });
  w.querySelector('#more').onclick = () => { pk.hidden = !pk.hidden; w.querySelector('#more').classList.toggle('on', !pk.hidden); if(!pk.hidden) loadHSV(); SFX.play('select'); fit(); };
  w.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { alvo = +b.dataset.t; SFX.play('select'); paint(); if(!pk.hidden) loadHSV(); });
  w.querySelectorAll('.sw button').forEach(b => b.onclick = () => pick(b.dataset.hex, b.dataset.n));
  w.querySelector('#ok').onclick = next;
  paint();
}

function R_mascote(w){
  if(!S.mascote) S.mascote = C.mascotDefault;
  const cores = [{name:'Igual à marca', hex:S.cor, same:true}, ...C.colors];
  w.innerHTML = `<span class="k mono">${I('heart')} 3 · O mascote</span>
  <h2>Escolha o mascote que mais combina com o seu negócio</h2>
  <div class="mstage"><img id="mi" src="${mascURL()}" alt=""><div class="bubble" id="mb">${esc(pickLine('hello'))}</div></div>
  <div class="mgrid">${MASCOTES.LIST.map(m=>`<button data-sfx data-id="${m.id}" class="${S.mascote===m.id?'on':''}" aria-label="${esc(m.name)}"><img src="${MASCOTES.url(m.id, S.mascoteCor, 120)}" alt=""><small>${esc(m.name)}</small><em>${m.estilo}</em></button>`).join('')}</div>
  <p class="mono" style="font-size:10.5px;margin-top:12px">Cor do mascote</p>
  <div class="msw">${cores.map(c=>`<button data-sfx style="background:${c.hex};color:${onColor(c.hex)}" data-hex="${c.hex}" data-n="${esc(c.name)}" aria-label="${esc(c.name)}" class="${S.mascoteCor.toUpperCase()===c.hex.toUpperCase()?'on':''}">${c.same?'=':''}</button>`).join('')}</div>
  <button class="btn" id="ok"><span>Continuar</span><span class="dot">${I('arrow-right')}</span></button>`;
  const refresh = () => {
    w.querySelector('#mi').src = mascURL();
    w.querySelectorAll('.mgrid button').forEach(b=>{ b.classList.toggle('on', b.dataset.id===S.mascote); b.querySelector('img').src = MASCOTES.url(b.dataset.id, S.mascoteCor, 120); });
    w.querySelectorAll('.msw button').forEach(b=>b.classList.toggle('on', b.dataset.hex.toUpperCase()===S.mascoteCor.toUpperCase()));
    saveChoices();
  };
  w.querySelectorAll('.mgrid button').forEach(b => b.onclick = () => { S.mascote = b.dataset.id; w.querySelector('#mb').textContent = pickLine('hello'); refresh(); SFX.play('pop'); });
  w.querySelectorAll('.msw button').forEach(b => b.onclick = () => { S.mascoteCor = b.dataset.hex.toUpperCase(); S.mascoteCorNome = b.dataset.n === 'Igual à marca' ? (S.corNome||'da marca') : b.dataset.n; refresh(); SFX.play('color'); });
  w.querySelector('#ok').onclick = next;
}

function R_modo(w){
  w.innerHTML = `<span class="k mono">${I('gamepad-2')} 5 · A modalidade</span>
  <h2>Escolha o tipo de jogo</h2>
  <div class="grid modes">${C.modes.map(m=>`<button data-sfx class="opt mode${S.modo===m.id?' on':''}" data-id="${m.id}"><span class="ck">${I('zap')}</span><img class="mil" src="${ART['m_'+m.id]||''}" alt=""><b>${esc(m.name)}</b><small>${esc(m.sub||'')}</small></button>`).join('')}</div>`;
  w.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    S.modo = b.dataset.id; saveChoices(); SFX.play('select');
    w.querySelectorAll('.opt').forEach(x=>x.classList.toggle('on', x===b));
    setTimeout(next, 260);
  });
}

function R_objetivo(w){
  w.innerHTML = `<span class="k mono">${I('target')} 6 · O objetivo</span>
  <h2>Esse advergame pode te servir de várias formas. Qual delas mais te atrai?</h2>
  <div class="list">${C.goals.map(g=>`<button data-sfx class="opt row${S.objetivo===g.id?' on':''}" data-id="${g.id}"><span class="ck">${I('zap')}</span><span class="oi">${I(g.icon)}</span><span><b>${esc(g.name)}</b></span></button>`).join('')}</div>`;
  w.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    S.objetivo = b.dataset.id; saveChoices(); SFX.play('select');
    w.querySelectorAll('.opt').forEach(x=>x.classList.toggle('on', x===b));
    setTimeout(next, 260);
  });
}

function R_pronto(w){
  const left = demoLeft();
  w.innerHTML = `<span class="k mono">${I('sparkles')} Seu jogo está pronto</span>
  <h2>Montado. Agora é <span class="hl">jogar</span>.</h2>
  <div class="ficha"><div class="hd"><img src="${mascURL()}" alt=""><span><span class="mono" style="font-size:11px">${esc(neg().name)}</span><b>${esc(S.nome||'Seu negócio')}</b></span></div>
    <dl><dt>Cores</dt><dd><span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${S.cor};border:1.5px solid #121212;vertical-align:-2px"></span> ${esc(S.corNome)} <span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${S.cor2};border:1.5px solid #121212;vertical-align:-2px;margin-left:6px"></span> ${esc(S.cor2Nome||'')}</dd>
    <dt>Mascote</dt><dd>${esc(masc().name)} · ${esc(S.mascoteCorNome||'')}</dd><dt>Jogo</dt><dd>${esc(modo().name)}</dd><dt>Objetivo</dt><dd>${esc(obj().name)}</dd></dl></div>
  ${left>0
    ? `<button class="btn" id="play"><span>Jogar meu jogo</span><span class="dot">${I('play')}</span></button>`
    : ''}
  ${waCTA('Quero esse jogo de verdade', 'Fala com a Montaggio no WhatsApp', left<=0)}`;
  const p = w.querySelector('#play'); if(p) p.onclick = startGame;
}
const fmt = s => { s=Math.ceil(s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };

/* =====================================================================
   JOGO (Canvas 2D, simulação por passos: __mtg.step(s) nos testes)
   ===================================================================== */
const cv = $('#cv'), ctx = cv.getContext('2d');
let W = 360, H = 540, DPR = 1, G = null, raf = 0, lastT = 0, demoSaveT = 0;
const iconCache = {};
function iconImg(name, color){
  const k = name+'|'+color; if(iconCache[k]) return iconCache[k];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${(window.ICONS||{})[name]||''}</svg>`;
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return iconCache[k] = im;
}
function sizeCanvas(){
  const box = $('#cvw').getBoundingClientRect();
  const aw = Math.max(200, box.width - 16), ah = Math.max(240, box.height - 8);
  W = 360; H = Math.round(Math.min(720, Math.max(420, W * ah / aw)));
  const sc = Math.min(aw / W, ah / H);
  DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W*sc*DPR); cv.height = Math.round(H*sc*DPR);
  cv.style.width = Math.round(W*sc)+'px'; cv.style.height = Math.round(H*sc)+'px';
  ctx.setTransform(cv.width/W, 0, 0, cv.height/H, 0, 0);
}
function rr(x,y,w,h,r){ ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x,y,w,h,r) : ctx.rect(x,y,w,h); }

function newMatch(){
  const m = S.modo || 'chuva';
  G = { mode:m, t:0, score:0, combo:0, lives:C.startLives, buys:0, misses:0, over:false, paused:false, spawn:0.6,
        items:[], fx:[], conf:[], shake:0, hold:{l:false,r:false,j:false}, inv:0, rare:0, rareCaught:0,
        px:W/2, py:0, vy:0, ground:true, jumpT:0, stack:null, cells:[],
        held: makeItem('good'), joy:0, bubble:null, adT:3.2, adN:0, vx:0, pd:0,
        body:{tilt:0, tv:0, tiltT:0, sq:0, sv:0} };
  G.held.kind = 'good';
  if(m==='corrida'){ G.py = H-110; G.spawn = 1.1; }
  if(m==='empilha'){
    const bw = 200; G.stack = { blocks:[{x:22, w:bw}], cur:{x:0, w:bw, dir:1}, cam:0, drop:null };
  }
}
function preloadIcons(){
  const cols = [onColor(S.cor), '#121212', '#FF4B1F', '#F3EEE4'];
  const names = [...neg().items, 'x', 'gem', 'rocket', 'package', neg().icon, ...((neg().scene||{}).props||[])];
  cols.push(S.cor, S.cor2, onColor(S.cor2), 'rgba(18,18,18,.45)');
  return Promise.all(names.flatMap(n => cols.map(c => { const im = iconImg(n, c); return im.decode ? im.decode().catch(()=>{}) : Promise.resolve(); })));
}
let mascImg = null;
function loadMascot(){ mascImg = MASCOTES.canvas(masc().id, S.mascoteCor); if(!mascImg) MASCOTES.ready.then(()=>{ mascImg = MASCOTES.canvas(masc().id, S.mascoteCor); }); }
function say(txt, dur=2.4, prio=1){
  if(!G) return;
  if(G.bubble && G.bubble.prio > prio && G.bubble.t < G.bubble.dur) return;
  G.bubble = { txt, t:0, dur, prio };
}
function startGame(){
  if(demoLeft() <= 0){ showLock(); return; }
  preloadIcons(); loadMascot();
  $('#game').classList.add('on');
  $('#gName').textContent = S.nome || 'Seu negócio';
  $('#gIni').textContent = (S.nome||'M').trim().charAt(0).toUpperCase();
  buildControls();
  requestAnimationFrame(() => { sizeCanvas(); newMatch(); hideOv(); hud(); showStart(); loop0(); });
}
function exitGame(){ sceneKey = ''; $('#game').classList.remove('on'); cancelAnimationFrame(raf); raf=0; G=null; go(STEPS.length-1); }

/* Controles: segurar (hold), sem swipe, área de toque grande */
function buildControls(){
  const c = $('#ctr'); c.innerHTML = '';
  const mk = (label, key) => { const b = h(`<button>${label}</button>`);
    const on = e => { e.preventDefault(); if(!G) return; G.hold[key]=true; b.classList.add('on'); if(key==='j') press(); };
    const off = e => { if(!G) return; G.hold[key]=false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev, off));
    b.addEventListener('contextmenu', e=>e.preventDefault());
    c.appendChild(b); return b; };
  if(S.modo==='chuva'){ mk(I('arrow-left'),'l'); mk(I('arrow-right'),'r'); }
  else if(S.modo==='corrida'){ mk('PULAR','j'); }
  else if(S.modo==='empilha'){ mk('SOLTAR','j'); }
  else { c.appendChild(h(`<div class="hint mono">Toque nos produtos na tela.<br>Não toque no X.</div>`)); }
}
addEventListener('keydown', e => { if(!G) return;
  if(e.key==='ArrowLeft') G.hold.l=true; if(e.key==='ArrowRight') G.hold.r=true;
  if(e.key===' '||e.key==='ArrowUp'){ if(!G.hold.j) press(); G.hold.j=true; e.preventDefault(); } });
addEventListener('keyup', e => { if(!G) return;
  if(e.key==='ArrowLeft') G.hold.l=false; if(e.key==='ArrowRight') G.hold.r=false; if(e.key===' '||e.key==='ArrowUp') G.hold.j=false; });
cv.addEventListener('pointerdown', e => {
  if(!G || G.paused || G.over) return;
  const r = cv.getBoundingClientRect(); const x = (e.clientX-r.left)*W/r.width, y = (e.clientY-r.top)*H/r.height;
  if(G.mode==='toque') tapAt(x,y); else if(G.mode==='corrida' || G.mode==='empilha') press();
});

function press(){
  if(!G || G.paused || G.over) return;
  if(G.mode==='corrida' && G.ground){ G.vy = -640; G.ground = false; G.jumpT = 0; SFX.play('jump'); kick(-3.4, -.8); }
  if(G.mode==='empilha') dropBlock();
}

/* Itens: produto do negócio, X (não pega), raro (premium = ouro x5 / lançamento = NOVO x3) */
function pickKind(){
  const g = S.objetivo, r = Math.random();
  if(g==='premium' && r < C.rareChance.premium) return 'gold';
  if(g==='lancamento' && r < C.rareChance.lancamento) return 'new';
  return Math.random() < .2 ? 'bad' : 'good';
}
function itemIcon(it){ return it.kind==='bad' ? 'x' : it.kind==='gold' ? 'gem' : it.kind==='new' ? 'rocket' : it.icon; }
function makeItem(kind){ const its = neg().items; return { kind, icon: its[Math.floor(Math.random()*its.length)], x:0, y:0, r:22, life:0 }; }
const mult = () => Math.min(3, 1 + Math.floor(G.combo/5)*.5);
function gain(it, x, y){
  const base = it.kind==='gold' ? 50 : it.kind==='new' ? 30 : 10;
  if(it.kind==='gold' || it.kind==='new'){ G.rareCaught++; }
  G.combo++; const pts = Math.round(base*mult()); G.score += pts;
  G.fx.push({x, y, txt:'+'+pts, t:0, col: it.kind==='gold' ? '#FFC21A' : '#D4FF3A'});
  G.held = { kind:it.kind, icon:it.icon }; G.joy = .35; kick(1.8, 0);
  if(it.kind==='gold' || it.kind==='new'){ SFX.play('rare'); confetti(x, y, 18); } else SFX.play('gain', G.combo);
  if(G.combo > 0 && G.combo % 10 === 0) confetti(W/2, H*.35, 28);
  if(it.kind==='gold' || it.kind==='new') say(pickLine('rare'), 2.2, 3);
  else if(G.combo > 0 && G.combo % 10 === 0) say(pickLine('combo'), 1.8, 2);
  else if(Math.random() < .18) say(pickLine('gain'), 1.2, 1);
}
function hurt(x, y, txt='-1 VIDA'){
  if(G.inv > 0) return;
  G.lives--; G.combo = 0; G.inv = 1; G.shake = .25; kick(3, (Math.random()<.5?-1:1)*3.2); G.fx.push({x, y, txt, t:0, col:'#FF4B1F'}); say(pickLine('hurt'), 1.4, 2); SFX.play('hurt');
  if(G.lives <= 0) outOfLives();
}

/* Física de desenho animado: o mascote tem inércia, inclina e se deforma por um instante (molas amortecidas) */
const PHY = () => C.physics || {};
function kick(sq, tilt){ if(!G) return; const k = PHY().wobble ?? 1; G.body.sv += sq*k; G.body.tv += tilt*k; }
function upBody(dt){
  const B = G.body, P = PHY();
  B.tv += (-(B.tilt - B.tiltT)*(P.tiltSpring ?? 170) - B.tv*(P.tiltDamp ?? 11)) * dt; B.tilt += B.tv*dt;
  B.sv += (-B.sq*(P.squashSpring ?? 260) - B.sv*(P.squashDamp ?? 10)) * dt; B.sq += B.sv*dt;
  B.tilt = Math.max(-.45, Math.min(.45, B.tilt)); B.sq = Math.max(-.28, Math.min(.28, B.sq));
}
const approach = (v, t, a) => v < t ? Math.min(t, v + a) : Math.max(t, v - a);
function update(dt){
  if(!G || G.over || G.paused) return;
  G.t += dt; demoUsed += dt; G.inv = Math.max(0, G.inv-dt);
  const sp = 1 + Math.min(1.4, G.t/22);   // acelera aos poucos
  if(G.mode==='chuva') upChuva(dt, sp);
  else if(G.mode==='corrida') upCorrida(dt, sp);
  else if(G.mode==='toque') upToque(dt, sp);
  else upEmpilha(dt, sp);
  upBody(dt);
  G.fx.forEach(f=>f.t+=dt); G.fx = G.fx.filter(f=>f.t<.9);
  G.shake = Math.max(0, (G.shake||0) - dt);
  for(const p of G.conf){ p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 520*dt; p.a += p.va*dt; } G.conf = G.conf.filter(p=>p.t < 1.4);
  G.joy = Math.max(0, G.joy-dt);
  if(G.bubble){ G.bubble.t += dt; if(G.bubble.t > G.bubble.dur) G.bubble = null; }
  G.adT -= dt;
  if(G.adT <= 0){ G.adN++;
    const L = C.mascotLines, txt = G.adN === 1 ? pickLine('tellIntro') : G.adN % 3 === 0 ? fala(L.goal[S.objetivo]||'') : pickLine(G.adN % 3 === 1 ? 'tell' : 'ad');
    say(txt, 3.4, 1); G.adT = 5.5 + Math.random()*2; }
  demoSaveT += dt; if(demoSaveT > 1){ demoSaveT = 0; store.set({demoUsed}); }
  if(demoLeft() <= 0){ store.set({demoUsed}); endMatch(true); return; }
  if(G.t >= C.matchSeconds && !G.over) endMatch(false);
}
function upChuva(dt, sp){
  const pw = 80, py = H-80;
  const P = PHY(), maxV = P.maxSpeed ?? 340, tMax = P.tiltMax ?? .2;
  const d = (G.hold.r?1:0) - (G.hold.l?1:0);
  if(d !== G.pd){                                    // mudança brusca de comando
    if(d === 0) kick(1.6 * Math.abs(G.vx)/maxV, G.vx/maxV * 1.9);   // soltou: o corpo segue em frente
    else kick(2.4, -d * 1.2 * (G.pd === -d ? 2 : 1));                // arrancou ou virou: amassa e fica pra trás
    G.pd = d;
  }
  const acc = d === 0 ? (P.friction ?? 1100) : (Math.sign(G.vx) === -d && Math.abs(G.vx) > 40 ? (P.brake ?? 2600) : (P.accel ?? 1700));
  G.vx = approach(G.vx, d*maxV, acc*dt);
  G.px += G.vx*dt;
  const lo = pw/2+6, hi = W-pw/2-6;
  if(G.px < lo || G.px > hi){ G.px = Math.max(lo, Math.min(hi, G.px)); if(Math.abs(G.vx) > 80) kick(2.2*Math.abs(G.vx)/maxV, -G.vx/maxV*2); G.vx *= -.25; }
  G.body.tiltT = G.vx/maxV * tMax;
  G.spawn -= dt;
  if(G.spawn <= 0){ const it = makeItem(pickKind()); it.x = 30 + Math.random()*(W-60); it.y = -24; it.v = (130 + Math.random()*40) * sp; G.items.push(it); G.spawn = Math.max(.38, .95 - G.t*.014); }
  for(const it of G.items){
    it.y += it.v*dt;
    if(!it.done && it.y > py-40 && it.y < py+36 && Math.abs(it.x-G.px) < pw/2+10){
      it.done = true; if(it.kind==='bad') hurt(it.x, py-30); else gain(it, it.x, py-30);
    }
    if(!it.done && it.y > H+24){ it.done = true; if(it.kind!=='bad'){ G.combo=0; G.misses++; if(G.misses % C.missesPerLife === 0) hurt(it.x, H-90, 'PERDEU 3'); } }
  }
  G.items = G.items.filter(i=>!i.done);
}
function upCorrida(dt, sp){
  const ground = H-110, v = 230*sp;
  if(!G.ground){ G.jumpT += dt; const g = (G.hold.j && G.jumpT < .22 && G.vy < 0) ? 1100 : 2100; G.vy += g*dt; G.py += G.vy*dt; if(G.py >= ground){ kick(Math.min(4.5, G.vy/180), 1.2); G.py = ground; G.vy = 0; G.ground = true; } }
  G.body.tiltT = G.ground ? (PHY().runLean ?? .07) : Math.max(-.22, Math.min(.22, G.vy*.0003));
  G.spawn -= dt;
  if(G.spawn <= 0){
    if(Math.random() < .55){ const hgt = 34 + Math.random()*30; G.items.push({kind:'box', x:W+30, w:34+Math.random()*20, h:hgt}); }
    const pk = pickKind(); const it = makeItem(pk==='bad' ? 'good' : pk); it.x = W+90+Math.random()*60; it.y = ground - (Math.random()<.5 ? 40 : 130); G.items.push(it);
    G.spawn = Math.max(.75, 1.5 - G.t*.012) + Math.random()*.35;
  }
  const px = 72, ps = 40;
  for(const it of G.items){
    it.x -= v*dt;
    if(it.done) continue;
    if(it.kind==='box'){
      if(px+ps/2-4 > it.x - it.w/2 && px-ps/2+4 < it.x + it.w/2 && G.py > ground - it.h + 4){ it.done = true; hurt(px, G.py-70); }
    } else if(Math.hypot(it.x-px, it.y-(G.py-36)) < 40){ it.done = true; gain(it, it.x, it.y-20); }
    if(it.x < -60) it.done = true;
  }
  G.items = G.items.filter(i=>!i.done);
}
function cellsGeom(){ const top = AWN+30, gw = W-36, gh = H-170; const cw = gw/3, ch = Math.min(gh/3, cw*1.15); const oy = top + (gh-ch*3)/2; return {ox:18, oy, cw, ch}; }
function upToque(dt, sp){
  G.spawn -= dt;
  if(G.spawn <= 0){
    const busy = new Set(G.items.map(i=>i.cell)); const free = [0,1,2,3,4,5,6,7,8].filter(c=>!busy.has(c));
    if(free.length){ const it = makeItem(pickKind()); it.cell = free[Math.floor(Math.random()*free.length)]; it.ttl = Math.max(.75, 1.35 - G.t*.012); G.items.push(it); }
    G.spawn = Math.max(.32, .72 - G.t*.01);
  }
  for(const it of G.items){ it.life += dt; if(it.life > it.ttl){ it.done = true; if(it.kind!=='bad') G.combo = 0; } }
  G.items = G.items.filter(i=>!i.done);
}
function tapAt(x, y){
  const g = cellsGeom(); kick(1.2, (x - 58)/W * 3.5);
  for(const it of G.items){
    const cx = g.ox + (it.cell%3+.5)*g.cw, cy = g.oy + (Math.floor(it.cell/3)+.5)*g.ch;
    if(Math.abs(x-cx) < g.cw/2 && Math.abs(y-cy) < g.ch/2){ it.done = true; if(it.kind==='bad') hurt(cx, cy-30); else gain(it, cx, cy-30); break; }
  }
  G.items = G.items.filter(i=>!i.done);
}
const BH = 34;
function upEmpilha(dt, sp){
  const st = G.stack, cur = st.cur, lvl = st.blocks.length;
  const v = (150 + lvl*9) * Math.min(1.6, sp);
  // o bloco acelera e freia nas pontas em vez de virar seco
  const lo = -cur.w*.35, hi = W + cur.w*.35 - cur.w, edge = 46;
  const ease = Math.max(.35, Math.min(1, (cur.dir > 0 ? hi - cur.x : cur.x - lo) / edge));
  cur.x += cur.dir * v * ease * dt;
  if(cur.x <= lo + 1 && cur.dir < 0){ cur.x = lo; cur.dir = 1; cur.sv = (cur.sv||0) + 2.6; }
  if(cur.x >= hi - 1 && cur.dir > 0){ cur.x = hi; cur.dir = -1; cur.sv = (cur.sv||0) + 2.6; }
  cur.sv = (cur.sv||0) + (-(cur.sq||0)*300 - cur.sv*12)*dt; cur.sq = Math.max(-.3, Math.min(.3, (cur.sq||0) + cur.sv*dt));
  st.swv = (st.swv||0) + (-(st.sway||0)*90 - st.swv*4.5)*dt; st.sway = (st.sway||0) + st.swv*dt;
  st.land = Math.max(0, (st.land||0) - dt*3.5);
  const target = Math.max(0, (lvl - 6) * BH); st.cam += (target - st.cam) * Math.min(1, dt*6);
  if(st.drop){ st.drop.y += 600*dt; if(st.drop.y > H+80) st.drop = null; }
}
function dropBlock(){
  const st = G.stack, cur = st.cur, top = st.blocks[st.blocks.length-1];
  const l = Math.max(cur.x, top.x), r = Math.min(cur.x+cur.w, top.x+top.w), ov = r - l;
  const yTop = H - 40 - BH*st.blocks.length + st.cam;
  SFX.play('drop');
  if(ov < 14){ st.drop = {x:cur.x, w:cur.w, y:yTop}; hurt(W/2, yTop-30, 'ERROU'); cur.x = cur.dir>0 ? -cur.w*.3 : W-cur.w*.7; return; }
  const perfect = Math.abs(cur.x - top.x) < 7;
  st.swv = (st.swv||0) + ((cur.x + cur.w/2) - (top.x + top.w/2)) / top.w * (perfect ? .4 : 2.6) + cur.dir*.6; st.land = 1; kick(2, 0);
  const nb = perfect ? {x:top.x, w:top.w} : {x:l, w:ov};
  st.blocks.push(nb);
  const it = makeItem(pickKind()==='gold' ? 'gold' : 'good'); nb.icon = it.icon;
  if(perfect){ G.combo += 2; it.kind = S.objetivo==='lancamento' && Math.random()<.4 ? 'new' : it.kind; }
  gain(it, nb.x + nb.w/2, yTop - 20);
  if(perfect){ G.fx.push({x:W/2, y:yTop-52, txt:'PERFEITO', t:0, col:'#D4FF3A'}); SFX.play('perfect'); confetti(nb.x + nb.w/2, yTop, 14); }
  cur.w = nb.w; cur.x = cur.dir>0 ? -cur.w*.3 : W - cur.w*.7;
}

/* ===== Desenho ===== */
/* Fundo doodle (estilo papel de parede de chat) com os objetos do negócio, na cor da marca */
let sceneKey = '', doodlePat = null, doodleImg = null;
function buildScene(){
  const k = S.negocio + '|' + S.cor; if(k === sceneKey) return; sceneKey = k; doodlePat = null;
  const src = ART['d_' + (S.negocio || 'varejo')]; if(!src) return;
  doodleImg = new Image();
  doodleImg.onload = () => {
    const sz = C.doodleTile || 300, c = document.createElement('canvas'); c.width = c.height = sz;
    const x = c.getContext('2d'); x.drawImage(doodleImg, 0, 0, sz, sz);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = mixColor(S.cor, '#121212', .25); x.fillRect(0, 0, sz, sz);
    doodlePat = ctx.createPattern(c, 'repeat');
  };
  doodleImg.src = src;
}
function mixColor(a, b, k){ const p = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)); const A = p(a), B = p(b); return 'rgb(' + A.map((v,i)=>Math.round(v*(1-k)+B[i]*k)).join(',') + ')'; }
function confetti(x, y, n){ if(!G) return; const cols = [S.cor, S.cor2, '#121212', S.mascoteCor, '#fff'];
  for(let i=0;i<n;i++){ const a = Math.random()*Math.PI*2, v = 140 + Math.random()*220; G.conf.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 180, t:0, a:Math.random()*6, va:(Math.random()-.5)*14, c:cols[i%cols.length], w:5+Math.random()*4}); } }
/* Toldo da fachada com o nome e o ícone do negócio */
const AWN = 46;
function drawAwning(){
  const n = 9, sw = W/n, y0 = 24;
  ctx.fillStyle = '#121212'; ctx.fillRect(0, y0-2, W, 4);
  for(let i=0;i<n;i++){ ctx.fillStyle = i%2 ? S.cor2 : S.cor; ctx.fillRect(i*sw, y0, sw+1, AWN-14);
    ctx.beginPath(); ctx.arc(i*sw + sw/2, y0 + AWN-14, sw/2, 0, Math.PI); ctx.fill(); }
  ctx.strokeStyle = '#121212'; ctx.lineWidth = 2; ctx.beginPath();
  for(let i=0;i<n;i++) ctx.arc(i*sw + sw/2, y0 + AWN-14, sw/2, Math.PI, 0, true); ctx.stroke();
  // placa
  const nm = (S.nome||'Seu negócio'); ctx.font = '800 15px "Bricolage Grotesque", sans-serif';
  const tw = Math.min(W-90, ctx.measureText(nm).width), pw = tw + 48, px = (W-pw)/2, py = y0 + 4;
  ctx.fillStyle = '#121212'; rr(px, py, pw, 26, 13); ctx.fill();
  const im = iconImg(neg().icon, S.cor2); if(im.complete && im.naturalWidth) ctx.drawImage(im, px+8, py+4, 18, 18);
  ctx.fillStyle = '#F3EEE4'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.beginPath(); ctx.rect(px+30, py, pw-36, 26); ctx.clip(); ctx.fillText(nm, px+32, py+14); ctx.restore();
  ctx.textBaseline = 'alphabetic';
}
/* Balcão/chão com os objetos do negócio repetidos */
function drawFloor(y, hgt){
  ctx.fillStyle = '#121212'; ctx.fillRect(0, y, W, hgt);
  ctx.fillStyle = S.cor; ctx.fillRect(0, y, W, 4); ctx.fillStyle = S.cor2; ctx.fillRect(0, y+4, W, 3);
  const props = (neg().scene && neg().scene.props) || [neg().icon], step = 46, off = G.mode==='corrida' ? (G.t*230) % step : 0;
  ctx.globalAlpha = .55;
  for(let i=-1, x=-off; x < W+step; i++, x += step){ const im = iconImg(props[((i%props.length)+props.length)%props.length], S.cor); if(im.complete && im.naturalWidth && hgt > 18) ctx.drawImage(im, x+12, y+8, 18, 18); }
  ctx.globalAlpha = 1;
}
/* Fachadas passando ao fundo (corrida) */
function drawStreet(ground){
  const bw = 120, sp = (G.t*70) % bw, props = (neg().scene && neg().scene.props) || [neg().icon];
  for(let i=0, x=-sp; x < W+bw; i++, x += bw){
    const k = Math.floor((G.t*70)/bw) + i, hh = 120 + (k%3)*26, y = ground - hh;
    ctx.fillStyle = 'rgba(255,248,238,.85)'; ctx.strokeStyle = 'rgba(18,18,18,.35)'; ctx.lineWidth = 2;
    rr(x+6, y, bw-12, hh, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = k%2 ? S.cor : S.cor2; ctx.globalAlpha = .7; ctx.fillRect(x+6, y+10, bw-12, 14); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(18,18,18,.12)'; rr(x+bw/2-14, ground-46, 28, 46, 4); ctx.fill();
    const im = iconImg(props[((k%props.length)+props.length)%props.length], 'rgba(18,18,18,.45)'); if(im.complete && im.naturalWidth) ctx.drawImage(im, x+bw/2-13, y+34, 26, 26);
  }
}
function drawConfetti(){ for(const p of G.conf){ ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p.t/1.4); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.w/2, -p.w/4, p.w, p.w/2); ctx.restore(); } }
function draw(){
  if(!G) return;
  buildScene();
  ctx.save();
  if(G.shake > 0) ctx.translate((Math.random()-.5)*8*G.shake/.25, (Math.random()-.5)*8*G.shake/.25);
  ctx.fillStyle = '#F3EEE4'; ctx.fillRect(-10,-10,W+20,H+20);
  if(doodlePat){ ctx.save(); ctx.globalAlpha = C.doodleAlpha ?? .16; const o = (G.t*8) % (C.doodleTile||300); ctx.translate(-o, -o); ctx.fillStyle = doodlePat; ctx.fillRect(0, 0, W + o + 10, H + o + 10); ctx.restore(); }
  // marca d'água com o nome do negócio
  ctx.save(); ctx.globalAlpha = .06; ctx.fillStyle = S.cor; ctx.textAlign = 'center';
  const nm = (S.nome||'').toUpperCase();
  ctx.font = '800 60px "Bricolage Grotesque", sans-serif'; const fs = Math.max(22, Math.min(60, 60 * (W-24) / Math.max(1, ctx.measureText(nm).width)));
  ctx.font = '800 ' + Math.floor(fs) + 'px "Bricolage Grotesque", sans-serif'; for(let i=0;i<5;i++) ctx.fillText(nm, W/2, 120 + i*H/5 - (G.t*20 % (H/5))); ctx.restore();
  if(G.mode==='corrida') drawStreet(H-110);
  if(G.mode==='chuva') drawChuva(); else if(G.mode==='corrida') drawCorrida(); else if(G.mode==='toque') drawToque(); else drawEmpilha();
  drawAwning();
  drawConfetti();
  // barra do tempo da partida
  const p = Math.min(1, G.t / C.matchSeconds);
  ctx.fillStyle = 'rgba(18,18,18,.12)'; rr(14, 10, W-28, 8, 4); ctx.fill();
  ctx.fillStyle = S.cor2; rr(14, 10, (W-28)*(1-p), 8, 4); ctx.fill(); ctx.strokeStyle = '#121212'; ctx.lineWidth = 1.5; ctx.stroke();
  // efeitos de texto
  ctx.textAlign = 'center'; ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
  for(const f of G.fx){ ctx.globalAlpha = 1 - f.t/.9; ctx.fillStyle = '#121212'; ctx.fillText(f.txt, f.x+2, f.y - f.t*40 + 2); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, f.y - f.t*40); }
  ctx.globalAlpha = 1;
  if(G.combo >= 5){ ctx.font = '500 13px "DM Mono", monospace'; ctx.fillStyle = '#121212'; ctx.textAlign = 'right'; ctx.fillText('COMBO x'+mult().toFixed(1).replace('.0',''), W-16, AWN+40); }
  ctx.restore();
}
/* Mascote segurando o último produto pego, com pulinho de alegria */
function drawMascot(x, baseY, h){
  const w = mascImg ? h*mascImg.width/mascImg.height : h*.6, B = G.body;
  const jump = G.joy > 0 ? Math.sin((1 - G.joy/.35)*Math.PI)*10 : 0;
  const foot = baseY + Math.sin(G.t*5)*1.5 - jump;
  ctx.save(); ctx.globalAlpha = G.inv>0 && Math.floor(G.inv*10)%2 ? .45 : 1;
  ctx.fillStyle = 'rgba(18,18,18,.12)'; ctx.beginPath(); ctx.ellipse(x + B.tilt*h*.3, baseY-2, Math.min(w,h*.6)*.42*(1+B.sq), 4, 0, 0, Math.PI*2); ctx.fill();
  ctx.translate(x, foot); ctx.rotate(B.tilt); ctx.scale(1 + B.sq, 1 - B.sq);   // pivô nos pés
  if(mascImg) ctx.drawImage(mascImg, -w/2, -h, w, h);
  if(G.held) token(G.held, (MASCOTES.HANDS.x-.5)*w, -h + h*MASCOTES.HANDS.y, h*.12);
  ctx.restore();
}
/* Balão de fala no canvas: até 2 linhas, rabinho apontando pro mascote */
function drawBubble(ax, ay, side){
  const b = G.bubble; if(!b) return;
  const k = Math.min(1, b.t/.15, (b.dur-b.t)/.2);
  ctx.save(); ctx.globalAlpha = Math.max(0, k);
  ctx.font = '700 14px "Bricolage Grotesque", sans-serif';
  const maxW = 196, words = b.txt.split(' '), lines = []; let line = '';
  for(const wd of words){ const t = line ? line+' '+wd : wd; if(ctx.measureText(t).width > maxW && line){ lines.push(line); line = wd; } else line = t; }
  lines.push(line); if(lines.length > 3) lines.length = 3;
  const bw = Math.min(maxW, Math.max(...lines.map(l=>ctx.measureText(l).width))) + 22, bh = lines.length*17 + 14;
  let bx, by;
  if(side){ bx = Math.min(W-8-bw, ax); by = ay - bh; }
  else { bx = Math.max(8, Math.min(W-8-bw, ax - bw/2)); by = ay - bh - 12; }
  // balão e rabinho num contorno só (sem emenda nem borda atravessando o rabinho)
  const r = side ? Math.min(14, (bh-14)/2) : 14;
  ctx.beginPath();
  ctx.moveTo(bx+r, by); ctx.lineTo(bx+bw-r, by); ctx.arcTo(bx+bw, by, bx+bw, by+r, r);
  ctx.lineTo(bx+bw, by+bh-r); ctx.arcTo(bx+bw, by+bh, bx+bw-r, by+bh, r);
  if(!side){ const tx = Math.max(bx+r+9, Math.min(bx+bw-r-9, ax)); ctx.lineTo(tx+8, by+bh); ctx.lineTo(tx, by+bh+12); ctx.lineTo(tx-8, by+bh); }
  ctx.lineTo(bx+r, by+bh); ctx.arcTo(bx, by+bh, bx, by+bh-r, r);
  if(side){ const cy = by + bh/2; ctx.lineTo(bx, cy+6); ctx.lineTo(bx-13, cy+9); ctx.lineTo(bx, cy-5); }
  ctx.lineTo(bx, by+r); ctx.arcTo(bx, by, bx+r, by, r); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#121212'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#121212'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  lines.forEach((l,i) => ctx.fillText(l, bx+11, by+21+i*17));
  ctx.restore();
}
function token(it, x, y, r){
  const bad = it.kind==='bad', gold = it.kind==='gold', nw = it.kind==='new';
  ctx.fillStyle = bad ? '#121212' : gold ? '#FFC21A' : nw ? '#D4FF3A' : S.cor;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#121212'; ctx.stroke();
  const col = bad ? '#FF4B1F' : (gold||nw) ? '#121212' : onColor(S.cor);
  const im = iconImg(itemIcon(it), col); if(im.complete && im.naturalWidth) ctx.drawImage(im, x-r*.62, y-r*.62, r*1.24, r*1.24);
  if(nw){ ctx.font = '500 10px "DM Mono", monospace'; ctx.fillStyle = '#121212'; ctx.textAlign = 'center'; ctx.fillText('NOVO', x, y - r - 5); }
}
function drawChuva(){
  for(const it of G.items) token(it, it.x, it.y, it.r);
  drawFloor(H-22, 22);
  drawMascot(G.px, H-20, 100);
  drawBubble(G.px, H-122);
}
function drawCorrida(){
  const ground = H-110;
  drawFloor(ground, H-ground);
  ctx.fillStyle = 'rgba(243,238,228,.12)'; for(let i=0;i<10;i++){ const x = ((i*60 - G.t*230) % 600 + 600) % 600 - 30; ctx.fillRect(x, ground+18, 30, 4); }
  for(const it of G.items){
    if(it.kind==='box'){ ctx.fillStyle = '#121212'; rr(it.x-it.w/2, ground-it.h, it.w, it.h, 6); ctx.fill(); const im = iconImg('package', '#F3EEE4'); if(im.complete) ctx.drawImage(im, it.x-11, ground-it.h/2-11, 22, 22); }
    else token(it, it.x, it.y, 20);
  }
  drawMascot(74, G.py+4, 88);
  drawBubble(74, G.py-88);
}
function drawToque(){
  const g = cellsGeom();
  for(let c=0;c<9;c++){ const x = g.ox + (c%3)*g.cw, y = g.oy + Math.floor(c/3)*g.ch; ctx.fillStyle = 'rgba(18,18,18,.06)'; rr(x+5, y+5, g.cw-10, g.ch-10, 18); ctx.fill(); }
  for(const it of G.items){
    const cx = g.ox + (it.cell%3+.5)*g.cw, cy = g.oy + (Math.floor(it.cell/3)+.5)*g.ch;
    const k = Math.min(1, it.life/.12) * (it.life > it.ttl-.12 ? Math.max(0,(it.ttl-it.life)/.12) : 1);
    token(it, cx, cy, Math.max(1, (g.cw*.36) * k));
  }
  drawFloor(H-8, 8);
  drawMascot(58, H-6, 112);
  const mw = mascImg ? 112*mascImg.width/mascImg.height : 67; drawBubble(Math.min(W-160, 58 + mw*.42 + 14), H-76, true);
}
function drawEmpilha(){
  const st = G.stack, n = st.blocks.length;
  const yOf = i => H - 40 - BH*(i+1) + st.cam;
  const sh = i => (st.sway||0) * 26 * Math.pow(i/Math.max(1, n), 1.3);   // a torre balança mais em cima
  drawFloor(H-40+st.cam, 400);
  st.blocks.forEach((b,i) => { const y = yOf(i); if(y > H+40) return;
    const top = i === n-1, sq = top ? Math.sin((1-(st.land||0))*Math.PI) * (st.land||0) * .22 : 0;
    const bh = (BH-3)*(1-sq), bw = b.w*(1+sq*.6), bx = b.x + sh(i) - (bw-b.w)/2, by = y + (BH-3-bh);
    ctx.fillStyle = i===0 ? '#121212' : i%2 ? S.cor : S.cor2; ctx.strokeStyle = '#121212'; ctx.lineWidth = 2.5; rr(bx, by, bw, bh, 8); ctx.fill(); ctx.stroke();
    if(b.icon && b.w > 36){ const im = iconImg(b.icon, i%2 ? onColor(S.cor) : onColor(S.cor2)); if(im.complete) ctx.drawImage(im, bx+bw/2-11, by+bh/2-11, 22, 22); }
    else if(i===0){ ctx.fillStyle = '#F3EEE4'; ctx.font = '800 15px "Bricolage Grotesque", sans-serif'; ctx.textAlign = 'center'; ctx.fillText((S.nome||'').slice(0,18), b.x+b.w/2, y+22); } });
  const cy = yOf(n), c = st.cur, q = c.sq||0, cw = c.w*(1-q*.5), ch = (BH-3)*(1+q*.4);
  ctx.save(); ctx.translate(c.x + c.w/2 + sh(n), cy + (BH-3)/2); ctx.rotate(-c.dir*.03);
  ctx.fillStyle = n%2 ? S.cor : S.cor2; ctx.strokeStyle = '#121212'; ctx.lineWidth = 2.5; rr(-cw/2, -ch/2, cw, ch, 8); ctx.fill(); ctx.stroke(); ctx.restore();
  if(st.drop){ ctx.globalAlpha = .5; ctx.fillStyle = '#121212'; rr(st.drop.x, st.drop.y, st.drop.w, BH-3, 8); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.font = '500 12px "DM Mono", monospace'; ctx.fillStyle = '#121212'; ctx.textAlign = 'left'; ctx.fillText('ANDAR ' + (n-1), 16, AWN+40);
  drawMascot(W-48, H-6, 96);
  drawBubble(W-48, H-106);
}

/* HUD */
function goalChip(){
  const sc = G ? G.score : 0, g = S.objetivo;
  if(g==='fidelizar') return 'CARIMBOS ' + Math.min(C.stampCard, Math.floor(sc/C.stampEvery)) + '/' + C.stampCard;
  if(g==='desconto'){ const t = [...C.couponTiers].reverse().find(t=>sc>=t.min); return 'CUPOM ' + t.pct + '%'; }
  if(g==='premium'){ const t = [...C.premiumTiers].reverse().find(t=>sc>=t.min); return 'NÍVEL ' + t.name.toUpperCase(); }
  if(g==='destaque') return 'RANKING ' + rankPos(sc) + 'º';
  if(g==='lancamento') return 'NOVIDADE x' + (G ? G.rareCaught : 0);
  return '';
}
function rankPos(sc){ return 1 + C.rivals.filter(r=>r[1] > sc).length; }
function hud(){
  if(!G) return;
  $('#gScore').textContent = G.score + ' PTS';
  $('#gGoal').textContent = goalChip();
  const n = Math.max(C.startLives, G.lives);
  $('#gLives').innerHTML = Array.from({length:n}, (_,i)=>`<span class="${i<G.lives?'':'off'}">${I('heart')}</span>`).join('');
  const dl = demoLeft(); const d = $('#gDemo'); d.textContent = 'TESTE ' + fmt(dl); d.classList.toggle('low', dl <= 20);
}

/* Telas por cima do jogo */
function showOv(html){ $('#ovc').innerHTML = html; $('#ov').classList.add('on'); }
function hideOv(){ $('#ov').classList.remove('on'); }
function showStart(){
  G.paused = true;
  showOv(`<span class="k mono">${I(modo().icon)} ${esc(modo().name)}</span>
    <h3>${esc(S.nome||'Seu negócio')}</h3>${mascHTML(fala(C.mascotLines.goal[S.objetivo]||''))}
    <button class="btn" id="ovGo"><span>Valendo!</span><span class="dot">${I('play')}</span></button>
    <button class="btn ghost" id="ovBack">${I('arrow-left')} Voltar e mudar o jogo</button>`);
  $('#ovGo').onclick = () => { hideOv(); G.paused = false; say(pickLine('start'), 2.2, 2); SFX.play('start'); };
  $('#ovBack').onclick = exitGame;
}
function outOfLives(){
  G.paused = true;
  const canBuy = G.buys < C.buyLivesPerMatch && demoLeft() > 0;
  showOv(`${mascHTML(pickLine('buy'))}
    <h3>Acabaram as vidas.</h3>
    ${canBuy ? `<button class="btn" id="ovBuy"><span>Simular uma compra</span><span class="dot">${I('hand-coins')}</span></button>` : ''}
    <button class="btn ghost" id="ovEnd">Ver meu resultado</button>`);
  const b = $('#ovBuy'); if(b) b.onclick = () => { SFX.play('buy'); G.buys++; G.lives = 1; G.inv = 1.2; G.fx.push({x:W/2, y:H/2, txt:'+1 VIDA', t:0, col:'#D4FF3A'}); say(pickLine('buy'), 2, 3); hideOv(); G.paused = false; hud(); };
  $('#ovEnd').onclick = () => endMatch(false);
}
function endMatch(byDemo){
  if(!G || G.over) return;
  G.over = true; G.paused = true; store.set({demoUsed});
  S.last = G.score; S.best = Math.max(S.best||0, G.score); saveChoices();
  hud(); draw(); SFX.play('end');
  showResult(byDemo || demoLeft() <= 0);
}
function resultBlock(sc){
  const g = S.objetivo, n = neg();
  if(g==='fidelizar'){ const k = Math.min(C.stampCard, Math.floor(sc/C.stampEvery));
    return `<div class="stamps">${Array.from({length:C.stampCard},(_,i)=>`<i class="${i<k?'on':''}">${i<k?I(n.icon):''}</i>`).join('')}</div>`; }
  if(g==='desconto'){ const t = [...C.couponTiers].reverse().find(t=>sc>=t.min); const nx = C.couponTiers.find(x=>x.min>sc);
    return `<div class="coupon"><span class="pc">${t.pct}%</span><span><b>Cupom de exemplo</b><br><small class="mono">DEMO-${String(sc).padStart(4,'0')}</small></span></div>`; }
  if(g==='premium'){ const t = [...C.premiumTiers].reverse().find(t=>sc>=t.min);
    return `<div class="coupon"><span class="pc">${I('gem')}</span><span><b>Nível ${t.name}</b><br><small class="mono">${G.rareCaught} DOURADO${G.rareCaught===1?'':'S'}</small></span></div>`; }
  if(g==='destaque'){ const rows = C.rivals.map(r=>({n:r[0], s:r[1]})); rows.push({n:'VOCÊ', s:sc, me:true}); rows.sort((a,b)=>b.s-a.s);
    return `<div class="rank">${(()=>{ const t=rows.slice(0,5); return t.some(r=>r.me)?t:[...rows.slice(0,4), rows.find(r=>r.me)]; })().map((r,i)=>`<div class="${r.me?'me':''}"><span class="p">${rows.indexOf(r)+1}º</span>${esc(r.n)}<span class="s">${r.s}</span></div>`).join('')}</div>`; }
  return `<div class="coupon"><span class="pc">${I('rocket')}</span><span><b>Lançamento x${G.rareCaught}</b><br><small class="mono">NOVIDADES PEGAS</small></span></div>`;
}
function showResult(locked){
  const sc = G.score;
  showOv(`<span class="k mono">${I('trophy')} ${locked ? 'Fim do teste' : 'Fim da partida'}</span>
    <div class="score"><span class="n">${sc}</span><span class="mono">pontos</span></div>
    ${mascHTML(fala(C.mascotLines.endSell))}
    ${resultBlock(sc)}
    ${waCTA('Quero esse jogo no meu negócio', 'Chama a Montaggio no WhatsApp')}
    ${locked ? '' : `<button class="btn ghost" id="ovAgain">${I('rotate-ccw')} Jogar de novo · resta ${fmt(demoLeft())}</button>`}
    <button class="btn ghost" id="ovOut">Voltar para a ficha</button>`);
  const a = $('#ovAgain'); if(a) a.onclick = () => { newMatch(); hud(); showStart(); };
  $('#ovOut').onclick = exitGame;
}
function showLock(){
  SFX.play('lock');
  $('#game').classList.add('on'); buildControls(); sizeCanvas(); loadMascot(); if(!G) newMatch(); G.over = true; G.paused = true; draw(); hud();
  showOv(`${mascHTML('Gostou? Fala com a Montaggio e me coloca no seu balcão!')}
    <h3>Seus 2 minutos de teste acabaram.</h3>
    ${waCTA('Quero o meu jogo', 'Chama a Montaggio no WhatsApp')}
    <a class="btn ghost" href="${esc(C.cardapioUrl)}" target="_blank" rel="noopener" style="text-decoration:none">Ver os 5 jogos do cardápio</a>
    <button class="btn ghost" id="ovOut">Voltar para a ficha</button>`);
  $('#ovOut').onclick = exitGame;
}

/* Laço: rAF de verdade no celular; __mtg.step() nos testes */
function frame(dt){ update(dt); hud(); draw(); }
function loop0(){ cancelAnimationFrame(raf); lastT = performance.now(); raf = requestAnimationFrame(loop); }
function loop(now){ const dt = Math.min(.05, (now-lastT)/1000); lastT = now; frame(dt); raf = requestAnimationFrame(loop); }
addEventListener('resize', () => { if($('#game').classList.contains('on')){ sizeCanvas(); draw(); } });
document.addEventListener('visibilitychange', () => { if(document.hidden){ store.set({demoUsed}); } else lastT = performance.now(); });

window.__mtg = {
  step(s, fps=60){ const n = Math.round(s*fps); for(let i=0;i<n;i++) frame(1/fps); },
  state(){ return G && { mode:G.mode, t:+G.t.toFixed(2), score:G.score, lives:G.lives, combo:G.combo, over:G.over, paused:G.paused, items:G.items.length, demoLeft:+demoLeft().toFixed(1) }; },
  choices:S, press, tapAt, hold(k,v){ if(G) G.hold[k]=v; }, go, startGame,
  stop(){ cancelAnimationFrame(raf); raf=0; },
  items(){ return G ? G.items.map(i=>({kind:i.kind, cell:i.cell, x:i.x, y:i.y})) : []; },
  geom(){ return Object.assign(cellsGeom(), {W, H}); },
  setDemoUsed(v){ demoUsed = v; store.set({demoUsed}); },
  say(t){ say(t, 3, 9); },
  body(){ return G && { tilt:+G.body.tilt.toFixed(3), sq:+G.body.sq.toFixed(3), vx:Math.round(G.vx) }; }
};

MASCOTES.ready.then(() => { if((step === 0 || step >= 3) && !$('#game').classList.contains('on')) go(step, true); });
go(0);
