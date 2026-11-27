
// ===== EDIT THESE =====
var WHATSAPP="233000000000";
var SUPABASE_URL="";      // from Supabase: Project Settings > API
var SUPABASE_ANON_KEY=""; // the public "anon" key, safe in the browser
var PAYSTACK_PUBLIC_KEY=""; // pk_live_... or pk_test_...
 // country code first, digits only
var RATES={ // USD placeholders: sea = per CBM, air = per kg. Replace with your forwarder's real rates.
 sea:{"China":{r:95,d:"35 to 45"},"Dubai (UAE)":{r:110,d:"25 to 35"},"United Kingdom":{r:130,d:"25 to 35"},"United States":{r:150,d:"30 to 40"},"Turkey":{r:120,d:"28 to 38"}},
 air:{"China":{r:6,d:"5 to 9"},"Dubai (UAE)":{r:4.5,d:"4 to 7"},"United Kingdom":{r:5.5,d:"4 to 7"},"United States":{r:6.5,d:"5 to 8"},"Turkey":{r:5,d:"4 to 7"}}};
var HANDLING={sea:120,air:40}, LOW=0.85, HIGH=1.2;
// ======================
