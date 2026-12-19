(function(){var D=window.FT_RPW,el=document.getElementById('ft-rpw');if(!D||!el)return;
var C=D.corridors,F=D.fields;function u(a){return a.filter(function(x,i){return a.indexOf(x)===i}).sort()}
var S=u(C.map(function(c){return c.s}));
el.innerHTML='<div class="ftc-f"><label>Sending from<select id="ftc-s"></select></label><label>Sending to<select id="ftc-d"></select></label><label>Amount<select id="ftc-a"><option value="200">About US$200</option><option value="500">About US$500</option></select></label></div><div id="ftc-sum"></div><div class="ftc-tw"><table class="ftc-t"><thead><tr><th>Provider</th><th>Type</th><th>Pay-out</th><th>Speed</th><th>Fee</th><th>FX margin</th><th>Total cost</th></tr></thead><tbody id="ftc-b"></tbody></table></div>';
var s=document.getElementById('ftc-s'),d=document.getElementById('ftc-d'),a=document.getElementById('ftc-a');
s.innerHTML=S.map(function(x){return '<option>'+x+'</option>'}).join('');s.value=S.indexOf('United States')>-1?'United States':S[0];
function fd(){var ds=u(C.filter(function(c){return c.s===s.value}).map(function(c){return c.d}));var cur=d.value;d.innerHTML=ds.map(function(x){return '<option>'+x+'</option>'}).join('');d.value=ds.indexOf(cur)>-1?cur:(ds.indexOf('Nigeria')>-1?'Nigeria':ds[0]);}
function e(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pct(v){return v==null?'n/a':v.toFixed(2)+'%'}
function r(){var c=C.filter(function(c){return c.s===s.value&&c.d===d.value})[0];if(!c)return;var big=a.value==='500',amt=big?c.a500:c.a200,ci=big?11:8,fi=big?9:6,xi=big?10:7,avg=big?c.avg500:c.avg200;
var P=c.p.slice().sort(function(x,y){return (x[ci]==null)-(y[ci]==null)||x[ci]-y[ci]});
document.getElementById('ftc-sum').innerHTML='<p><strong>'+e(c.s)+' to '+e(c.d)+'</strong>: sending '+e(amt)+' '+e(c.cur)+'. Average total cost across the '+P.length+' services surveyed: <strong>'+pct(avg)+'</strong>'+(avg!=null?' (about '+(amt*avg/100).toFixed(2)+' '+e(c.cur)+')':'')+'. Survey date: '+e(c.date)+'. The UN Sustainable Development Goal target is below 3%. A negative cost means that provider's exchange rate beat the mid-market rate on the survey day, often as a promotion.</p>';
document.getElementById('ftc-b').innerHTML=P.map(function(p,i){return '<tr'+(i===0?' class="ftc-best"':'')+'><td>'+e(p[0])+'</td><td>'+e(p[1])+'</td><td>'+e(p[4]||p[2])+'</td><td>'+e(p[5])+'</td><td>'+(p[fi]==null?'n/a':p[fi]+' '+e(c.cur))+'</td><td>'+pct(p[xi])+'</td><td><strong>'+pct(p[ci])+'</strong>'+(p[ci]!=null?'<br><small>about '+(amt*p[ci]/100).toFixed(2)+' '+e(c.cur)+'</small>':'')+'</td></tr>'}).join('');}
s.onchange=function(){fd();r()};d.onchange=r;a.onchange=r;fd();r();})();
