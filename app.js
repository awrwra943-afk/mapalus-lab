// Isi dengan URL Cloudflare Worker Anda. Kosong = mode contoh (naskah tetap, bukan AI).
const AI_URL = "https://mapalus-ai.awrwra943.workers.dev";
const $ = id => document.getElementById(id);
let pilih = null, riwayat = {}, hitung = {}, sibuk = false;
$("kasus").textContent = KASUS;
$("mode").textContent = AI_URL ? "(dijawab GenAI)" : "(mode contoh, tanpa AI)";
Object.entries(TIM).forEach(([k,o],i) => {
  const g = document.createElement("a-entity");
  g.setAttribute("position", `${(i-1)*1.6} 0 -3`);
  g.innerHTML = `<a-cylinder class="orang" radius="0.35" height="1.2" position="0 0.6 0" color="${o.warna}"></a-cylinder>
  <a-sphere class="orang" radius="0.3" position="0 1.5 0" color="#c99a72"></a-sphere>
  <a-cone radius-bottom="0.5" radius-top="0.02" height="0.25" position="0 1.85 0" color="#d9b56b"></a-cone>
  <a-text value="${o.nama}" align="center" position="0 0.7 0.4" width="3"></a-text>`;
  g.addEventListener("click", () => { pilih = k; $("siapa").textContent = o.nama; ucap(o, o.keluhan); });
  $("orang").appendChild(g);
});
function tulis(t){ const p=document.createElement("p"); p.textContent=t; $("log").appendChild(p); $("log").scrollTop=1e6; }
function ucap(o,t){
  tulis(o.nama+": "+t); $("ucap").setAttribute("value", o.nama+": "+t);
  if(window.speechSynthesis){ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang="id-ID"; speechSynthesis.speak(u); }
}
async function ai(system, messages){
  const r = await fetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({system,messages})});
  const d = await r.json(); if(!r.ok || !d.text) throw new Error("AI gagal"); return d.text;
}
$("kirim").onclick = async () => {
  const q=$("tanya").value.trim(); if(sibuk) return;
  if(!pilih || !q) return tulis("Pilih anggota dan tulis pertanyaan dahulu.");
  const k=pilih, o=TIM[k]; tulis("Anda: "+q); $("tanya").value="";
  const h = riwayat[k] = riwayat[k] || []; h.push({role:"user",text:q}); sibuk=true;
  try{
    if(!AI_URL){ hitung[k]=(hitung[k]||0); ucap(o,o.contoh[hitung[k]++ % o.contoh.length]); }
    else { const j = await ai(`Anda memerankan ${o.nama}, ${o.sifat}. Kasus: ${KASUS} Keluhan Anda: ${o.keluhan} Jawab dalam bahasa Indonesia, maksimal 2 kalimat, tetap dalam peran, jangan memberi solusi teori.`, h);
      h.push({role:"model",text:j}); ucap(o,j); }
  }catch(e){ h.pop(); tulis("Sambungan AI gagal, coba lagi."); }
  sibuk=false;
};
// [timbal balik, keadilan giliran, tanggung jawab bersama]
const S = {
 "Kolaborasi":[[90,85,90],"Kepentingan semua pihak digali dan solusi disusun bersama. Butuh waktu lebih banyak."],
 "Kompromi":[[70,75,65],"Cepat disepakati, tetapi tiap pihak melepas sebagian kebutuhannya."],
 "Akomodasi":[[60,40,45],"Hubungan terjaga sesaat, tetapi ketidakadilan giliran dapat menumpuk."],
 "Kompetisi":[[30,35,25],"Keputusan tegas, tetapi anggota dapat merasa tidak didengar."],
 "Menghindar":[[20,20,20],"Ketegangan reda sementara, sumber konflik tetap ada."]
};
Object.keys(S).forEach(n => { const b=document.createElement("button"); b.textContent=n; b.onclick=()=>putus(n); $("strategi").appendChild(b); });
async function putus(n){
  const alasan=$("alasan").value.trim(), H=$("hasil");
  if(Object.keys(riwayat).length<3) return H.textContent="Wawancarai ketiga anggota dahulu.";
  if(alasan.length<40) return H.textContent="Tulis alasan minimal 40 karakter.";
  const [skor,dampak]=S[n];
  H.innerHTML=`<h2>5. Dampak: ${n}</h2><p>${dampak}</p>`+["Timbal balik","Keadilan giliran","Tanggung jawab bersama"].map((x,i)=>`<p>${x}: <progress max="100" value="${skor[i]}"></progress> ${skor[i]}</p>`).join("")+`<p><small>Skor adalah ilustrasi untuk diskusi, bukan ukuran ilmiah.</small></p><p id="umpan"></p>`;
  const U=$("umpan");
  if(!AI_URL){ U.textContent="Refleksi: Apa sumber konfliknya (jadwal, komunikasi, atau peran)? Siapa yang belum didengar? Kapan strategi lain lebih tepat?"; return; }
  U.textContent="Menyusun umpan balik...";
  try{ U.textContent=await ai("Anda tutor Perilaku Organisasi. Nilai alasan mahasiswa memakai model Thomas-Kilmann dan nilai gotong royong Mapalus. Beri 1 kekuatan, 1 kelemahan, 1 pertanyaan pemantik, maksimal 100 kata, bahasa Indonesia, teks biasa.",
    [{role:"user",text:`Kasus: ${KASUS}\nStrategi: ${n}\nAlasan: ${alasan}`}]); }
  catch(e){ U.textContent="Umpan balik AI gagal, pilih strategi sekali lagi."; }
}
