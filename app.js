var $=function(i){return document.getElementById(i)};
var n=function(i){var v=parseFloat($(i).value);return isFinite(v)&&v>=0?v:0};
var usd=function(x){return "$"+x.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function load(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch(e){return []}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

Object.keys(RATES.sea).forEach(function(k){var o=document.createElement("option");o.textContent=k;$("o").appendChild(o)});

// tabs
var tabs=document.querySelectorAll("#tabs button");
tabs.forEach(function(b){b.onclick=function(){
 tabs.forEach(function(x){x.setAttribute("aria-selected",x===b);$(x.dataset.t).hidden=x!==b});
 if(b.dataset.t==="sq")renderQ(); if(b.dataset.t==="tr");}});

// freight
var last=null;
$("calc").onclick=function(){
 var m=$("m").value,o=$("o").value,ct=n("ct"),kg=n("kg"),L=n("L"),W=n("Wd"),H=n("H"),res=$("fres");
 res.hidden=false;
 if(!ct||!kg||!L||!W||!H){res.innerHTML='<p class="err">Enter cartons, weight and all three dimensions.</p>';last=null;return}
 var cbm=L*W*H/1e6*ct, act=kg*ct, vol=L*W*H/6000*ct, ch, unit, rate=RATES[m][o].r;
 if(m==="sea"){ch=Math.max(cbm,act/1000);unit=ch.toFixed(2)+" CBM chargeable"}
 else{ch=Math.max(act,vol);unit=ch.toFixed(1)+" kg chargeable"}
 var mid=ch*rate+HANDLING[m];
 last={desc:$("desc").value.trim()||"Goods",o:o,m:m,ct:ct,cbm:cbm,act:act,lo:mid*LOW,hi:mid*HIGH,mid:mid,d:RATES[m][o].d,u:n("u")};
 res.innerHTML='<h2>Estimate</h2><div class="big">'+usd(last.lo)+' to '+usd(last.hi)+'</div>'+
 '<table><tr><td>Total volume</td><td>'+cbm.toFixed(2)+' CBM</td></tr><tr><td>Actual weight</td><td>'+act.toFixed(0)+' kg</td></tr>'+
 '<tr><td>Billed on</td><td>'+unit+'</td></tr><tr><td>Transit time</td><td>'+last.d+' days</td></tr></table>'+
 '<button class="btn" id="b1">Use in landed cost</button><button class="btn alt" id="b2">Save quote</button><button class="btn alt" id="b3">Send on WhatsApp</button>';
 $("b1").onclick=function(){$("fv").value=last.mid.toFixed(2);if(last.u)$("un").value=last.u;tabs[1].click();landed()};
 $("b2").onclick=function(){var q=load("ll_q");q.unshift(last);save("ll_q",q.slice(0,30));$("b2").textContent="Saved"};
 $("b3").onclick=function(){wa(last)};
};
function wa(q){
 var t="Hello, please confirm a freight quote.\nGoods: "+q.desc+"\nFrom: "+q.o+" by "+q.m+"\nCartons: "+q.ct+" ("+q.cbm.toFixed(2)+" CBM, "+q.act.toFixed(0)+" kg)\nMy estimate: "+usd(q.lo)+" to "+usd(q.hi);
 window.open("https://wa.me/"+WHATSAPP+"?text="+encodeURIComponent(t),"_blank","noopener");
}

// landed cost
function landed(){
 var gv=n("gv"),fv=n("fv"),ins=gv*n("ins")/100,cif=gv+fv+ins,du=cif*n("du")/100,lv=cif*n("lv")/100,
 vat=(cif+du+lv)*n("vat")/100,cl=n("cl"),tot=cif+du+lv+vat+cl,un=n("un"),pu=un?tot/un:0,sp=n("sp"),h="";
 h='<table><tr><td>Goods</td><td>'+usd(gv)+'</td></tr><tr><td>Freight</td><td>'+usd(fv)+'</td></tr><tr><td>Insurance</td><td>'+usd(ins)+'</td></tr>'+
 '<tr><td>Import duty</td><td>'+usd(du)+'</td></tr><tr><td>Other levies</td><td>'+usd(lv)+'</td></tr><tr><td>VAT</td><td>'+usd(vat)+'</td></tr>'+
 '<tr><td>Clearing and local costs</td><td>'+usd(cl)+'</td></tr><tr class="tot"><td>Total landed cost</td><td>'+usd(tot)+'</td></tr>'+
 '<tr><td>Cost per unit</td><td>'+usd(pu)+'</td></tr>';
 if(sp>0&&un){var pr=sp*un-tot,mg=pr/(sp*un)*100;h+='<tr><td>Profit at your price</td><td class="'+(pr>=0?"good":"err")+'">'+usd(pr)+'</td></tr><tr><td>Margin</td><td class="'+(pr>=0?"good":"err")+'">'+mg.toFixed(1)+'%</td></tr>'}
 $("lres").innerHTML=h+'</table>';
}
["gv","fv","ins","du","lv","vat","cl","un","sp"].forEach(function(i){$(i).oninput=landed});landed();

// saved quotes
function renderQ(){
 var q=load("ll_q"),b=$("ql");
 if(!q.length){b.innerHTML='<p class="sm">No saved quotes yet. Calculate a freight estimate and tap Save quote.</p>';return}
 b.innerHTML=q.map(function(x,i){return '<div class="item"><strong>'+esc(x.desc)+'</strong><br>'+esc(x.o)+' by '+esc(x.m)+', '+x.ct+' cartons, '+x.cbm.toFixed(2)+' CBM<br>'+
 usd(x.lo)+' to '+usd(x.hi)+'<br><button class="btn sm" data-w="'+i+'">WhatsApp</button><button class="btn sm alt" data-d="'+i+'">Delete</button></div>'}).join("");
 b.querySelectorAll("[data-w]").forEach(function(e){e.onclick=function(){wa(q[e.dataset.w])}});
 b.querySelectorAll("[data-d]").forEach(function(e){e.onclick=function(){q.splice(e.dataset.d,1);save("ll_q",q);renderQ()}});
}

