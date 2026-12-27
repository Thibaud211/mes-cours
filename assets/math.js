/* Convertit le texte entre $...$ en MathML (même mini-syntaxe que les quiz). */
(function(){
'use strict';
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  var FONCTIONS = { ln: 1, log: 1, exp: 1, cos: 1, sin: 1, tan: 1, arccos: 1, arcsin: 1, arctan: 1, lim: 1, max: 1, min: 1, pgcd: 1, ppcm: 1 };
  var OPS = { cup: '∪', cap: '∩', setminus: '∖', pm: '±', in: '∈', dot: '·', perp: '⟂', iff: '⇔', imp: '⇒', deg: '°' };
  var GREC = { Delta: 'Δ', alpha: 'α', beta: 'β', pi: 'π', lambda: 'λ', theta: 'θ', inf: '∞', vide: '∅', RR: 'ℝ', NN: 'ℕ' };
  function mathml(s) {
    var t = [], re = /\s*(\d+(?:\.\d+)?|[A-Za-z]+|<=|>=|!=|[-+*\/=<>(){}\[\]^_,;|!])/g, m, i = 0;
    while ((m = re.exec(s))) t.push(m[1]);
    var MOTS = { frac: 1, sqrt: 1, set: 1, bar: 1, vec: 1, ov: 1, norm: 1, col: 1 };
    t = t.reduce(function (o, x) {        // un mot inconnu (« ax », « ac ») devient des lettres séparées, pour que ^ et _ visent la dernière
      if (/^[A-Za-z]{2,}$/.test(x) && !MOTS[x] && !OPS[x] && !GREC[x] && !FONCTIONS[x]) return o.concat(x.split(''));
      o.push(x); return o;
    }, []);
    function seq(stop) { var o = ''; while (i < t.length && stop.indexOf(t[i]) < 0) { var k = i; o += atom(); if (i === k) i++; } return o; }
    function script() {
      var x = t[i];
      if (x === '{') { i++; var r = seq(['}']); i++; return '<mrow>' + r + '</mrow>'; }
      if (x === '-') { i++; return '<mrow><mo>−</mo>' + script() + '</mrow>'; }
      return prim();
    }
    function prim() {
      var x = t[i++], r;
      if (x === undefined) return '';
      if (/^\d/.test(x)) return '<mn>' + x.replace('.', ',') + '</mn>';          // décimal : point dans la source, virgule à l'écran
      if ((x === 'bar') && t[i] === '(') { i++; r = seq([')']); i++; return '<mover accent="true"><mrow>' + r + '</mrow><mo>¯</mo></mover>'; }   // bar(A) : événement contraire
      if ((x === 'vec' || x === 'ov') && t[i] === '(') { i++; r = seq([')']); i++; return '<mover accent="true"><mrow>' + r + '</mrow><mo stretchy="true">→</mo></mover>'; }   // vec(u), ov(AB) : flèche au-dessus
      if ((x === 'norm') && t[i] === '(') { i++; r = seq([')']); i++; return '<mrow><mo>‖</mo>' + r + '<mo>‖</mo></mrow>'; }   // norm(u) : norme
      if ((x === 'col') && t[i] === '(') { i++; var c1 = seq([',']); i++; var c2 = seq([')']); i++; return '<mrow><mo>(</mo><mtable><mtr><mtd>' + c1 + '</mtd></mtr><mtr><mtd>' + c2 + '</mtd></mtr></mtable><mo>)</mo></mrow>'; }   // col(x,y) : coordonnées en colonne
      if ((x === 'frac') && t[i] === '(') { i++; var a = seq([',']); i++; var b = seq([')']); i++; return '<mfrac><mrow>' + a + '</mrow><mrow>' + b + '</mrow></mfrac>'; }
      if ((x === 'sqrt') && t[i] === '(') { i++; r = seq([')']); i++; return '<msqrt>' + r + '</msqrt>'; }
      if ((x === 'set') && t[i] === '(') { i++; r = seq([')']); i++; return '<mrow><mo>{</mo>' + r + '<mo>}</mo></mrow>'; }
      if (OPS[x]) return '<mo>' + OPS[x] + '</mo>';
      if (x === 'alpha') return '<mi mathvariant="normal">α</mi>';     // α droit : en italique il ressemble à un « a »
      if (GREC[x]) return '<mi>' + GREC[x] + '</mi>';
      if (/^[A-Za-z]+$/.test(x)) {
        if (x.length === 1) return '<mi>' + x + '</mi>';
        if (FONCTIONS[x]) return '<mi mathvariant="normal">' + x + '</mi>';
        return x.split('').map(function (c) { return '<mi>' + c + '</mi>'; }).join('');   // « ac » = a et c (produit implicite)
      }
      if (x === '(') { r = seq([')']); i++; return '<mrow><mo>(</mo>' + r + '<mo>)</mo></mrow>'; }
      if (x === '{') { r = seq(['}']); i++; return '<mrow>' + r + '</mrow>'; }
      var ops = { '*': '×', '-': '−', '<=': '≤', '>=': '≥', '!=': '≠', '<': '&lt;', '>': '&gt;' };
      return '<mo>' + (ops[x] || x) + '</mo>';
    }
    function atom() {
      var base = prim(), sub = null, sup = null;
      while (t[i] === '^' || t[i] === '_') { var k = t[i++], sc = script(); if (k === '^') sup = sc; else sub = sc; }
      if (sub && sup) return '<msubsup>' + base + sub + sup + '</msubsup>';
      if (sup) return '<msup>' + base + sup + '</msup>';
      if (sub) return '<msub>' + base + sub + '</msub>';
      return base;
    }
    return '<math>' + seq([]) + '</math>';
  }
  function fmt(s) {
    var p = String(s).split('$'), o = '';
    for (var k = 0; k < p.length; k++) o += k % 2 ? '<span class="qz-m">' + mathml(p[k]) + '</span>' : esc(p[k]);
    return o;
  }
  function convertir(){
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,liste=[];
    while((n=w.nextNode())){
      if(n.parentNode.closest('script,style,#quiz,#frise'))continue;
      if(/\$[^$]+\$/.test(n.nodeValue))liste.push(n);
    }
    liste.forEach(function(t){
      var s=document.createElement('span');s.innerHTML=fmt(t.nodeValue);t.parentNode.replaceChild(s,t);
    });
    if(liste.length)window.dispatchEvent(new Event('resize'));
  }
  convertir();
})();
