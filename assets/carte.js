(function(){
"use strict";
var D=JSON.parse(document.getElementById('cm').textContent),B=D.B,DET=D.DET;
var cl=document.getElementById('cl'),cr=document.getElementById('cr');
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
B.forEach(function(b){
  var br=el('div','br b'+b.n);br.dataset.n=b.n;
  var hub=el('div','hub');hub.appendChild(el('small','',b.n+' · '+b.small));hub.appendChild(el('b','',b.t));
  var lv=el('div','lv');
  b.leaves.forEach(function(l){
    var f=el('div','leaf');f.tabIndex=0;f.setAttribute('role','button');
    f.appendChild(el('b','',l[0]));f.appendChild(el('p','',l[1]));
    lv.appendChild(f);
  });
  if(b.side==='l'){br.appendChild(lv);br.appendChild(hub)}else{br.appendChild(hub);br.appendChild(lv)}
  (b.side==='l'?cl:cr).appendChild(br);
});


var dsec=document.getElementById('detail');
B.forEach(function(b){
  var g=el('div','dg b'+b.n),h=el('h3','',b.t);h.insertBefore(el('small','',b.n),h.firstChild);g.appendChild(h);
  b.leaves.forEach(function(l){
    var a=el('article');a.appendChild(el('h4','',l[0]));
    String(DET[l[0]]||l[1]).split('\n').forEach(function(s){a.appendChild(el('p','',s))});
    g.appendChild(a);
  });
  dsec.appendChild(g);
});
var EMB=false;
if(EMB)document.documentElement.classList.add('emb');
var map=document.getElementById('map'),svg=document.getElementById('lines'),core=document.getElementById('core');
function box(e){var r=e.getBoundingClientRect(),m=map.getBoundingClientRect();return{l:r.left-m.left,t:r.top-m.top,w:r.width,h:r.height}}
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}
function draw(){
  svg.innerHTML='';
  if(EMB)return;
  if(!window.matchMedia('(min-width:1100px)').matches)return;
  var m=map.getBoundingClientRect();svg.setAttribute('viewBox','0 0 '+m.width+' '+m.height);
  var c=box(core),cx=c.l+c.w/2,cy=c.t+c.h/2,cr_=c.w/2;
  document.querySelectorAll('.br').forEach(function(br){
    var n=br.dataset.n,col=css('--l'+n),h=box(br.querySelector('.hub')),hx=h.l+h.w/2,hy=h.t+h.h/2,hr=h.w/2;
    var left=hx<cx,ax=left?hx+hr:hx-hr;
    var ang=Math.atan2(hy-cy,hx-cx),bx=cx+Math.cos(ang)*cr_,by=cy+Math.sin(ang)*cr_;
    var dx=bx-ax;
    path('M'+ax+' '+hy+' C'+(ax+dx*.5)+' '+hy+' '+(bx-dx*.5)+' '+by+' '+bx+' '+by,col,4);
    br.querySelectorAll('.leaf').forEach(function(lf){
      var q=box(lf),ly=q.t+q.h/2,lx=left?q.l+q.w:q.l,hxe=left?hx-hr:hx+hr;
      var d=hxe-lx;
      path('M'+hxe+' '+hy+' C'+(hxe-d*.5)+' '+hy+' '+(lx+d*.5)+' '+ly+' '+lx+' '+ly,col,2);
    });
  });
}
function path(d,col,w){
  var p=document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke',col);p.setAttribute('stroke-width',w);p.setAttribute('stroke-linecap','round');
  svg.appendChild(p);
}
function redraw(){requestAnimationFrame(draw)}
var rev=document.getElementById('rev'),all=document.getElementById('all');
rev.onclick=function(){var on=rev.getAttribute('aria-pressed')!=='true';rev.setAttribute('aria-pressed',on);map.classList.toggle('rev',on);
  if(!on)document.querySelectorAll('.leaf.open').forEach(function(l){l.classList.remove('open')});redraw()};
all.onclick=function(){var open=all.dataset.o!=='1';all.dataset.o=open?'1':'';all.textContent=open?'Tout refermer':'Tout ouvrir';
  if(open){map.classList.add('rev');rev.setAttribute('aria-pressed','true')}
  document.querySelectorAll('.leaf').forEach(function(l){l.classList.toggle('open',open)});redraw()};
function tog(e){var l=e.target.closest('.leaf');if(l&&map.classList.contains('rev')){l.classList.toggle('open');redraw()}}
map.addEventListener('click',tog);
map.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog(e)}});
window.addEventListener('resize',redraw);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(redraw);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',redraw);
redraw();
})();
