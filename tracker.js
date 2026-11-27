// Public features: shipment tracking and deposit payment.
var sb=(window.supabase&&SUPABASE_URL&&SUPABASE_ANON_KEY)?window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
var STAGES=["Booked","Picked up","Departed origin","Arrived in Ghana","Customs cleared","Delivered"];

function track(ref){
  var out=$("tres");
  if(!sb){out.innerHTML='<p class="err">Tracking is not switched on yet. Add your Supabase keys in config.js.</p>';return}
  if(!ref){out.innerHTML='<p class="err">Enter your tracking reference.</p>';return}
  out.innerHTML='<p class="sm">Looking up...</p>';
  sb.rpc("track",{p_ref:ref.trim()}).then(function(r){
    if(r.error){out.innerHTML='<p class="err">Could not look that up. Try again in a moment.</p>';return}
    var s=r.data&&r.data[0];
    if(!s){out.innerHTML='<p class="err">No shipment found for that reference. Check it and try again.</p>';return}
    var bars="";for(var k=0;k<STAGES.length;k++)bars+='<i class="'+(k<=s.stage?"on":"")+'"></i>';
    out.innerHTML='<div class="item"><strong>'+esc(s.description||"Shipment")+'</strong><div class="sm">'+(s.mode==="sea"?"Sea":"Air")+(s.eta?", expected "+esc(s.eta):"")+'</div><div class="stages">'+bars+'</div><div class="'+(s.stage===5?"good":"")+'">'+STAGES[s.stage]+'</div><div class="sm">Updated '+new Date(s.updated_at).toLocaleDateString()+'</div></div>';
  });
}
$("tgo").onclick=function(){track($("tref").value)};
$("tref").onkeydown=function(e){if(e.key==="Enter")track(this.value)};
var qp=new URLSearchParams(location.search).get("ref");
if(qp){$("tref").value=qp;tabs[3].click();track(qp)}

$("pgo").onclick=function(){
  var m=$("pmsg"),email=$("pe").value.trim(),ghs=parseFloat($("pa").value);
  if(!PAYSTACK_PUBLIC_KEY||!window.PaystackPop){m.className="err";m.textContent="Payments are not switched on yet. Add your Paystack public key in config.js.";return}
  if(!/^\S+@\S+\.\S+$/.test(email)||!(ghs>0)){m.className="err";m.textContent="Enter a valid email and an amount above zero.";return}
  m.className="sm";m.textContent="";
  new PaystackPop().newTransaction({
    key:PAYSTACK_PUBLIC_KEY,email:email,amount:Math.round(ghs*100),currency:"GHS",
    onSuccess:function(t){m.className="good";m.textContent="Payment received. Reference: "+t.reference+". We will confirm your booking on WhatsApp."},
    onCancel:function(){m.className="err";m.textContent="Payment cancelled. You have not been charged."}
  });
};
