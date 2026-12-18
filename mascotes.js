/* =====================================================================
   Mascotes da Montaggio: 10 ilustrações geradas no Higgsfield
   (gpt_image_2_5, mesmo bloco de estilo, o gato como referência).
   O corpo foi gerado em magenta puro (#FF00FF), a "cor-chave": aqui no
   navegador o magenta é trocado pela cor escolhida, mantendo a sombra.
   Arquivos: assets/mascotes/<id>.webp (fundo transparente, 360 px de altura).
   ===================================================================== */
(function(){
  const LIST = [
    { id:'gato',       name:'Gatinho',   estilo:'fofo'      },
    { id:'buldogue',   name:'Chefe',     estilo:'sério'     },
    { id:'elegante',   name:'Raposa',    estilo:'elegante'  },
    { id:'atendente',  name:'Atendente', estilo:'humano'    },
    { id:'sacola',     name:'Sacolinha', estilo:'desenho'   },
    { id:'robo',       name:'Robô',      estilo:'robô 3D'   },
    { id:'pelucia',    name:'Ursinho',   estilo:'pelúcia'   },
    { id:'pixel',      name:'Pixel',     estilo:'pixel art' },
    { id:'heroi',      name:'Herói',     estilo:'super-herói' },
    { id:'geometrico', name:'Formas',    estilo:'geométrico' }
  ];
  const DIR = 'assets/mascotes/';
  const imgs = {}, cache = {}, urls = {};
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

  const ready = Promise.all(LIST.map(m => new Promise(res => {
    const im = new Image(); im.onload = () => { imgs[m.id] = im; res(); }; im.onerror = () => res(); im.src = (window.MASCOTES_DATA && MASCOTES_DATA[m.id]) || (DIR + m.id + '.webp');
  })));

  /* Troca o magenta pela cor: k = quanto o pixel é magenta; s = luz/sombra dele */
  function canvas(id, hex){
    const key = id + '|' + hex; if(cache[key]) return cache[key];
    const im = imgs[id]; if(!im) return null;
    const n = parseInt(hex.slice(1), 16), C = [n>>16&255, n>>8&255, n&255];
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently:true }); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for(let i = 0; i < p.length; i += 4){
      if(!p[i+3]) continue;
      const r = p[i], g = p[i+1], b = p[i+2];
      const k = Math.max(0, Math.min(1, (Math.min(r, b) - g) / 150)); if(!k) continue;
      const s = Math.max(r, b) / 255;
      p[i]   = r*(1-k) + C[0]*s*k;
      p[i+1] = g*(1-k) + C[1]*s*k;
      p[i+2] = b*(1-k) + C[2]*s*k;
    }
    x.putImageData(d, 0, 0);
    return cache[key] = c;
  }
  /* Para <img> nas telas: PNG da versão colorida (reduzida para miniaturas) */
  function url(id, hex, h){
    const key = id + '|' + hex + '|' + (h||0); if(urls[key]) return urls[key];
    const c = canvas(id, hex); if(!c) return BLANK;
    let out = c;
    if(h && h < c.height){ out = document.createElement('canvas'); out.height = h; out.width = Math.round(c.width*h/c.height); out.getContext('2d').drawImage(c, 0, 0, out.width, out.height); }
    return urls[key] = out.toDataURL('image/png');
  }

  // Mãos (onde fica o produto que o mascote segura), em fração da imagem
  window.MASCOTES = { LIST, ready, canvas, url, HANDS: { x: .5, y: .6 } };
})();
