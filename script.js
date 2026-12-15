(() => {
  "use strict";
  const levels = Array.from({length:10}, (_,i) => window[`VULN_LAB_LEVEL_${String(i+1).padStart(2,"0")}`]);
  const $ = id => document.getElementById(id);
  const STORAGE_KEY = "vulnlab_progress_v1";
  const state = { current: 0, solved: [], points: 0, flags: {}, cookies: {session:"guest-demo",role:"user"}, loggedIn:false, finalSteps:[] };
  const safeText = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      state.solved = Array.isArray(saved.solved) ? saved.solved : [];
      state.points = Number(saved.points) || 0;
    } catch (_) {}
  }
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({solved:state.solved,points:state.points}));
    updateStats();
  }
  function log(message, type="info") {
    const el = document.createElement("p");
    const time = new Date().toLocaleTimeString("id-ID",{hour12:false});
    el.innerHTML = `<time>${time}</time> <span class="${type}">${safeText(message)}</span>`;
    $("sessionLog").prepend(el);
  }
  function print(message, type="") {
    const p = document.createElement("p");
    p.className = type;
    p.textContent = message;
    $("terminalOutput").appendChild(p);
    $("terminalOutput").scrollTop = $("terminalOutput").scrollHeight;
  }
  function clearTerminal() { $("terminalOutput").innerHTML = ""; }
  function updateStats() {
    $("solvedCount").textContent = state.solved.length;
    $("scoreCount").textContent = state.points;
  }
  function renderNav() {
    $("missionNav").innerHTML = "";
    levels.forEach((l,i) => {
      const b = document.createElement("button");
      b.className = "mission-link" + (state.current===i ? " active":"");
      b.innerHTML = `<span class="num">${String(l.id).padStart(2,"0")}</span><span>${safeText(l.title)}</span>${state.solved.includes(l.id)?'<span class="check">✓</span>':""}`;
      b.addEventListener("click",()=>selectLevel(i));
      $("missionNav").appendChild(b);
    });
  }
  function selectLevel(i) {
    state.current=i; state.loggedIn=false; state.finalSteps=[];
    const l=levels[i];
    $("challengeCode").textContent=`MISSION // ${String(l.id).padStart(2,"0")}`;
    $("challengeDifficulty").textContent=l.diff;
    $("challengeCategory").textContent=l.cat;
    $("challengeTitle").textContent=l.title;
    $("challengeDescription").textContent=l.desc;
    $("challengeObjective").textContent=l.obj;
    $("missionStatus").textContent=state.solved.includes(l.id)?"✓ CLEARED":"● IN PROGRESS";
    $("hintBox").classList.add("hidden"); $("solutionBox").classList.add("hidden");
    $("flagFeedback").textContent=""; $("flagInput").value="";
    clearTerminal();
    print(`VULN-LAB :: MISSION ${String(l.id).padStart(2,"0")}`,"success");
    print(l.title);
    print("Ketik `help` untuk daftar perintah yang tersedia.");
    print("Catatan: ini simulasi browser, bukan target server sungguhan.","muted");
    renderNav();
    log(`Mission ${String(l.id).padStart(2,"0")} opened.`);
  }
  function solve(id) {
    const l=levels[id-1];
    if (!state.solved.includes(id)) {
      state.solved.push(id); state.points += l.diff==="EASY"?100:l.diff==="MEDIUM"?200:l.diff==="HARD"?300:500;
      save(); renderNav();
    }
    $("missionStatus").textContent="✓ CLEARED";
    $("flagFeedback").textContent="FLAG VALID — MISSION CLEARED.";
    $("flagFeedback").style.color="var(--green)";
    log(`Mission ${String(id).padStart(2,"0")} cleared.`, "success");
  }
  function showFlag(id) {
    const flag=levels[id-1].flag;
    print(`FLAG DISCOVERED: ${flag}`,"success");
    $("flagInput").value=flag;
    $("flagFeedback").textContent="Flag ditemukan. Tekan SUBMIT FLAG untuk validasi.";
    $("flagFeedback").style.color="var(--green)";
  }
  function help() {
    print("COMMANDS:");
    print("  help                         tampilkan perintah");
    print("  clear                        bersihkan terminal");
    print("  hint                         tampilkan petunjuk");
    print("  [perintah khusus misi]       ikuti objective misi");
    print("Gunakan perintah sesuai konteks challenge aktif.");
  }
  function run(raw) {
    const cmd=raw.trim();
    if(!cmd) return;
    print(`player@vuln-lab:~$ ${cmd}`,"muted");
    const l=levels[state.current], id=l.id, lower=cmd.toLowerCase();
    if(lower==="help"){help();return;}
    if(lower==="clear"){clearTerminal();return;}
    if(lower==="hint"){print(l.hint,"warning");return;}
    let matched=false;
    const out=(s,t="")=>{print(s,t);matched=true;};
    if(id===1){
      if(lower==="cookies") out(`document.cookie (demo): session=${state.cookies.session}; role=${state.cookies.role}`);
      else if(lower.startsWith("setcookie ")){
        const m=cmd.slice(10).match(/^role=(user|admin)$/i);
        if(m){state.cookies.role=m[1].toLowerCase();out(`Cookie simulasi diperbarui: role=${state.cookies.role}`,"success");}
        else out("Format: setcookie role=admin","error");
      } else if(lower==="whoami"){
        out(`role=${state.cookies.role}`);
        if(state.cookies.role==="admin") showFlag(id);
      }
    } else if(id===2){
      if(lower==="inspect") out("DOM snapshot: <main>Welcome trainee</main> · metadata: author=ops · hidden comment detected");
      else if(lower==="view-source"){
        out("<!-- TODO: remove before release -->");
        out("<!-- training flag: "+l.flag+" -->","success");
      }
    } else if(id===3){
      if(lower.startsWith("login ")){
        const payload=cmd.slice(6);
        if(/'\s*or\s*'1'\s*=\s*'1/i.test(payload) || /or\s+1\s*=\s*1/i.test(payload)){
          state.loggedIn=true;out("SIMULATED SQLi: login accepted without valid credentials.","success");
        } else out("Login ditolak. Hint: evaluasi kondisi query simulasi.","error");
      } else if(lower==="dumpflag"){
        if(state.loggedIn) showFlag(id); else out("Akses ditolak. Login terlebih dahulu.","error");
      }
    } else if(id===4){
      if(lower.startsWith("search ")){
        const input=cmd.slice(7);
        if(/<\s*(script|img|svg)|onerror\s*=|onload\s*=/i.test(input)){
          out("XSS pattern detected in reflected output. (Payload tidak dieksekusi.)","success");showFlag(id);
        } else out(`Search result (escaped preview): ${input}`);
      }
    } else if(id===5){
      if(lower==="me") out("Current user: id=1001 · username=trainee · role=user");
      else if(lower==="profile 1001") out("Profile #1001: trainee / Public training profile.");
      else if(lower==="profile 1002"){out("Profile #1002: ops-admin / PRIVATE NOTE: access check missing.","warning");showFlag(id);}
      else if(lower.startsWith("profile ")) out("Record tidak ditemukan.");
    } else if(id===6){
      if(lower==="ls uploads") out("uploads/: avatar.png  notes.txt");
      else if(lower.startsWith("read ")){
        const path=cmd.slice(5);
        if(path.includes("../") && /config\.txt|secret\.txt/i.test(path)){out("SIMULATED FILE CONTENT: "+l.flag,"success");showFlag(id);}
        else out("File tidak ditemukan di sandbox virtual.","error");
      }
    } else if(id===7){
      if(lower==="include /etc/lab-note"){out("SIMULATED LFI RESOURCE: internal training note. "+l.flag,"success");showFlag(id);}
      else if(lower==="fetch http://internal.lab/metadata"){out("SIMULATED SSRF RESPONSE: internal-metadata=training-only. "+l.flag,"success");showFlag(id);}
    } else if(id===8){
      if(lower==="render {{7*7}}"){out("Template output (simulated): 49","success");showFlag(id);}
      else if(lower.startsWith("xml ") && /<!doctype/i.test(cmd) && /<!entity/i.test(cmd)){out("XXE pattern detected. External entity is NOT resolved. "+l.flag,"success");showFlag(id);}
    } else if(id===9){
      if(lower==="token") out("DEMO JWT CLAIMS: { \"sub\":\"trainee\", \"role\":\"user\", \"alg\":\"none\" }","warning");
      else if(lower==="forge role=admin"){out("SIMULATED TOKEN CLAIM CHANGED: role=admin. Signature verification is absent in this toy scenario.","success");showFlag(id);}
    } else if(id===10){
      if(lower==="recon"){state.finalSteps[0]=true;out("Recon: endpoint /api/profile accepts user-controlled object IDs.","success");}
      else if(lower==="access 1002" && state.finalSteps[0]){state.finalSteps[1]=true;out("Access check bypass simulated: record 1002 exposed.","success");}
      else if(lower==="render {{7*7}}" && state.finalSteps[1]){state.finalSteps[2]=true;out("Template expression evaluated in toy renderer: 49.","success");}
      else if(lower==="finalize" && state.finalSteps.every(Boolean)){out("Exploit chain complete. "+l.flag,"success");showFlag(id);}
      else if(lower==="finalize") out("Chain belum lengkap. Selesaikan recon → access 1002 → render {{7*7}}.","error");
    }
    if(!matched) out("Perintah tidak dikenali untuk misi ini. Ketik `help` atau gunakan hint.","error");
  }
  $("commandForm").addEventListener("submit",e=>{e.preventDefault();run($("commandInput").value);$("commandInput").value="";$("commandInput").focus();});
  $("hintBtn").addEventListener("click",()=>{$("hintBox").textContent=levels[state.current].hint;$("hintBox").classList.toggle("hidden");});
  $("solutionBtn").addEventListener("click",()=>{$("solutionBox").textContent=levels[state.current].solution;$("solutionBox").classList.toggle("hidden");});
  $("submitFlag").addEventListener("click",()=>{
    const val=$("flagInput").value.trim(), l=levels[state.current];
    if(val===l.flag){solve(l.id);}
    else {$("flagFeedback").textContent="FLAG INVALID — periksa kembali format dan nilainya.";$("flagFeedback").style.color="var(--red)";log(`Invalid flag submitted for mission ${l.id}.`,"error");}
  });
  $("flagInput").addEventListener("keydown",e=>{if(e.key==="Enter")$("submitFlag").click();});
  $("clearLog").addEventListener("click",()=>$("sessionLog").innerHTML="<p><time>CLEAR</time> Session log cleared.</p>");
  $("startBtn").addEventListener("click",()=>{selectLevel(0);$("challengePanel").scrollIntoView({behavior:"smooth",block:"start"});});
  $("resetBtn").addEventListener("click",()=>{
    if(confirm("Hapus seluruh progress VULN-LAB di browser ini?")){
      localStorage.removeItem(STORAGE_KEY);state.solved=[];state.points=0;updateStats();renderNav();selectLevel(state.current);log("Progress reset.");
    }
  });
  load();updateStats();renderNav();selectLevel(0);
})();
