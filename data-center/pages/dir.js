(function(){var D=window.FT_DIR,el=document.getElementById('ft-dir');if(!D||!el)return;var E=D.entries;
function e(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var L=E.map(function(x){return x.licence}).filter(function(x,i,a){return a.indexOf(x)===i});
el.innerHTML='<div class="ftc-f"><label>Search<input id="ftd-q" type="search" placeholder="Company name"></label><label>Licence type<select id="ftd-l"><option value="">All licence types</option>'+L.map(function(l){return '<option>'+e(l)+'</option>'}).join('')+'</select></label></div><p id="ftd-n"></p><div class="ftc-tw"><table class="ftc-t"><thead><tr><th>Company</th><th>CBN licence or authorisation</th><th>Address (IMTOs)</th></tr></thead><tbody id="ftd-b"></tbody></table></div>';
var q=document.getElementById('ftd-q'),l=document.getElementById('ftd-l');
function r(){var t=q.value.trim().toLowerCase(),lv=l.value;var R=E.filter(function(x){return(!lv||x.licence===lv)&&(!t||x.name.toLowerCase().indexOf(t)>-1)}).sort(function(a,b){return a.name.localeCompare(b.name)});
document.getElementById('ftd-n').textContent=R.length+' of '+E.length+' licence entries shown';
document.getElementById('ftd-b').innerHTML=R.map(function(x){return '<tr><td>'+e(x.name)+'</td><td>'+e(x.licence)+'</td><td>'+e(x.address)+'</td></tr>'}).join('');}
q.oninput=r;l.onchange=r;r();})();
