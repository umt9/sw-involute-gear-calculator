"use strict";

(() => {
  const byId = id => document.getElementById(id);
  const text = (tr, en) => english ? en : tr;
  if (english) {
    document.querySelectorAll("[data-en]").forEach(el => el.textContent = el.dataset.en);
    document.querySelector("#settings summary").setAttribute("aria-label", "Settings");
  }

  const menus = document.querySelectorAll("#settings,.mechanisms");
  document.addEventListener("click", e => {
    for (const menu of menus) if (!menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") for (const menu of menus) menu.open = false;
  });

  // Keep each library on its original page, including its existing selection and undo state.
  function pageChanged() {
    const temporary = !byId("single").hidden || !byId("workshop").hidden || !byId("rpm").hidden;
    if (!byId("rpm").hidden) {
      document.querySelector('.tool-nav a[href="#workshop"]').setAttribute("aria-current","page");
    }
    document.body.classList.toggle("temporary-page", temporary);
    if (window.chrome?.webview) {
      window.chrome.webview.postMessage(document.querySelector(".tool-page:not([hidden])").id);
    }
  }
  window.openLibrary = () => {
    if (document.body.classList.contains("temporary-page")) {
      location.hash = "pair";
      window.addEventListener("hashchange", window.openLibrary, {once: true});
      return;
    }
    const library = byId(byId("planet").hidden ? "projects" : "pg-library");
    library.open = !library.open;
    if (library.open) {
      library.querySelector("summary").focus({preventScroll:true});
      library.scrollIntoView({block:"nearest"});
    }
  };
  byId("my-projects").onclick = window.openLibrary;
  window.addEventListener("hashchange", pageChanged);
  pageChanged();

  function setupSpeedTool() {
    const bySpeed = byId("rpm-by-speed"), byRatio = byId("rpm-by-ratio");
    const unit = text(" dev/dk", " rpm");
    const format = value => value.toLocaleString(english ? "en-US" : "tr-TR", {
      maximumSignificantDigits: 10, useGrouping: false
    });
    let derive = false;
    function calculate() {
      const planet = byId("rpm-kind").value === "pg";
      const input = byId("rpm-in").value.trim();
      const desired = byId("rpm-out").value.trim();
      const entered = byId("rpm-ratio").value.trim();
      const result = document.calculateRatioSpeeds(entered, input, derive ? desired : "");
      const goal = derive ? result.targetGoal : entered;
      const ratio = ratioParts(goal)?.value;
      const output = derive ? parseDecimal(desired) : result.outputRpm;
      const valid = Number.isFinite(ratio) && ratio > 0 && parseDecimal(input) > 0 &&
        Number.isFinite(output) && output > 0;
      const possible = valid && (!planet || ratio > 2);
      byId("rpm-source").textContent = planet ? text("Güneş", "Sun") : text("Pinyon", "Pinion");
      byId("rpm-driven").textContent = planet ? text("Taşıyıcı", "Carrier") : text("Çark", "Gear");
      byId("rpm-value-in").textContent = parseDecimal(input) > 0 ? format(parseDecimal(input)) + unit : "—";
      byId("rpm-value-out").textContent = valid ? format(output) + unit : "—";
      byId("rpm-value-ratio").textContent = valid ? format(ratio) + " : 1" : "—";
      byId("rpm-direction").textContent = !valid ? "" : planet ?
        text("↻  ↻   Aynı yönde", "↻  ↻   Same direction") : text("↻  ↺   Ters yönde", "↻  ↺   Opposite directions");
      byId("rpm-hint").textContent = planet ?
        text("Halka sabit, güneş giriş, taşıyıcı çıkış.", "Fixed ring, sun input, carrier output.") :
        derive ? text("Pinyon giriş, çark çıkış.", "Pinion input, gear output.") :
          text("Pinyon giriş, çark çıkış. 2,5 veya 5:2 yazabilirsiniz.", "Pinion input, gear output. Enter 2.5 or 5:2.");
      byId("rpm-note").textContent = !valid ?
        text("Pozitif bir devir ve oran girin.", "Enter positive speeds and a positive ratio.") :
        !possible ? text("Bu planet düzeninde oran 2:1’den büyük olmalıdır.", "This planetary arrangement needs a ratio greater than 2:1.") :
        text("İdeal devir hesabı. Uygun diş sayılarını ve montaj ölçülerini bir sonraki adımda kontrol edin.",
          "Ideal speeds. Check tooth counts and mounting dimensions in the next step.");
      byId("rpm-transfer").textContent = planet ? text("Planet sisteminde ara", "Find a planetary set") : text("Dişli çifti ara", "Find a gear pair");
      byId("rpm-transfer").disabled = !possible;
      return possible ? {kind: planet ? "pg" : "pair", goal, input} : null;
    }
    function mode(value) {
      derive = value;
      bySpeed.setAttribute("aria-pressed", String(value));
      byRatio.setAttribute("aria-pressed", String(!value));
      byId("rpm-out-row").hidden = !value;
      byId("rpm-ratio-row").hidden = value;
      calculate();
    }
    byRatio.onclick = () => mode(false);
    bySpeed.onclick = () => mode(true);
    byId("rpm").addEventListener("input", calculate);
    byId("rpm").addEventListener("change", calculate);
    byId("rpm-transfer").onclick = () => {
      const settings = calculate();
      if (!settings) return;
      const {kind, goal, input} = settings;
      if (document.setRatioGoal(kind,derive ? compactRatio(goal) : goal,input)) {
        location.hash = kind === "pg" ? "planet" : "pair";
        requestAnimationFrame(() => requestAnimationFrame(() => {
          byId(kind+"-ratio-goal").scrollIntoView({block:"center"});
        }));
      } else byId("rpm-note").textContent = text("Oranı ve devirleri kontrol edin.", "Check the ratio and speeds.");
    };
    if (english) byId("rpm-method").setAttribute("aria-label","Calculation method");
    calculate();
  }
  document.rpmAnimationRate = kind => {
    const active = byId(kind+"-ratio-goal")?.getAttribute("aria-pressed") === "true";
    const rpm = active ? document.getRatioInputRpm(kind) : null;
    // Degrees per millisecond. Limit the visual rate only, never the calculated speed.
    return Number.isFinite(rpm) && rpm >= 0 ? Math.min(rpm*.006, .12) : kind==="pg" ? .09 : .03;
  };
  setupSpeedTool();

  function playback(button, svg) {
    let frame, previous;
    function pause() {
      cancelAnimationFrame(frame);
      frame = previous = null;
      button.textContent = "▶ " + text("Oynat", "Play");
      button.setAttribute("aria-pressed", "false");
    }
    function tick(now) {
      if (!svg.gearTurn || svg.closest(".tool-page").hidden || document.hidden) return pause();
      if (previous != null) svg.gearTurn(Math.min(80, now - previous) *
        (svg.id === "gear-diagram" ? document.rpmAnimationRate("pair") : 0.03));
      previous = now;
      frame = requestAnimationFrame(tick);
    }
    pause();
    button.onclick = () => {
      if (frame != null || !svg.gearTurn) return pause();
      button.textContent = "Ⅱ " + text("Duraklat", "Pause");
      button.setAttribute("aria-pressed", "true");
      frame = requestAnimationFrame(tick);
    };
    svg.addEventListener("pointerdown", pause);
    document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
    window.addEventListener("hashchange", pause);
    window.addEventListener("pagehide", pause);
    window.addEventListener("hostpause", pause);
    return pause;
  }
  playback(byId("pair-play"),byId("gear-diagram"));
  const single = byId("single-diagram");
  const pause = playback(byId("single-play"),single);
  function drawSingle() {
    pause();
    const m = parseDecimal(byId("single-module").value);
    const z = parseTeeth(byId("single-teeth").value, 2000);
    const angle = parseDecimal(byId("single-angle").value);
    const valid = m >= .000001 && m <= 10000 && Number.isInteger(z) && angle > 0 && angle < 45 &&
      hasSpurProfile(m,z,angle,0,0);
    byId("single-play").disabled = !valid;
    const note = byId("single-note");
    if (!valid) {
      note.textContent = text("Geçersiz ölçü veya profil. Son geçerli çizim ve sonuçlar korunuyor.",
        "Invalid input or profile. Showing the last valid drawing and results.");
      return;
    }
    const gear = spurMember(m,z,angle,0,0);
    const scale = 134 / gear.tip;
    const r = gear.diameter * scale;
    const root = gear.root * scale, base = gear.baseCircle * scale;
    const outline = z <= maxDrawnTeeth ?
      '<path class="gear-body gear-1" d="' + gearOutline(z, root,134,0,
        flankSamples(z,root,134,base,r,gear.thickness*scale*2)) + '"/>' :
      '<circle class="gear-body gear-1" r="134"/>';
    note.textContent = z > maxDrawnTeeth ? text("Yüksek diş sayısı için dış çember gösteriliyor.",
      "Showing the outer circle for high tooth counts.") : "";
    single.innerHTML = '<g>' + outline + '<path class="axis-mark" d="M0 0H'+r+'"/></g>' +
      '<circle class="pitch-circle" r="'+r+'"/><circle class="base-circle" r="'+base+'"/>' +
      '<circle class="gear-hub" r="'+r*.16+'"/>';
    let rotation = 0;
    single.gearTurn = delta => {
      rotation = (rotation+delta) % 360;
      single.firstElementChild.setAttribute("transform","rotate("+rotation+")");
    };
    spinControl(single, () => ({x:0,y:0,turn:single.gearTurn}));
    const rows = [[text("Bölüm çapı","Pitch diameter"),gear.diameter],[text("Dış çap","Tip diameter"),gear.tip],
      [text("Diş dibi çapı","Root diameter"),gear.root],[text("Temel çap","Base diameter"),gear.baseCircle]];
    document.querySelector(".single-results").innerHTML = rows.map(([name,value]) =>
      "<div><dt>"+name+"</dt><dd>"+formatMeasurement(value)+" mm</dd></div>").join("");
  }
  byId("single").addEventListener("input",drawSingle);
  drawSingle();

  // Compare files without importing, modifying, or selecting any record in the library.
  const files = [...document.querySelectorAll(".compare-jobs input")];
  const output = byId("compare-output");
  let version = 0;
  for (const input of files) input.onchange = async () => {
    const request = ++version;
    output.textContent = "";
    if (!files.every(el => el.files.length)) return;
    try {
      const pairs = await Promise.all(files.map(async el => {
        const file = el.files[0];
        if (file.size > 65536) throw Error();
        const state = readGearJob(await file.text());
        if (state.tool !== "pair") throw Error();
        const job = JSON.parse(savedJob(state));
        return calculateGearPair(job.Module,job.Teeth1,job.Teeth2,job.PressureAngle,job.ProfileShift,job.Backlash);
      }));
      if (request !== version) return;
      const rows = [[text("Modül","Module"),"module"," mm"],["z₁","teeth1",""],["z₂","teeth2",""],
        [text("Oran","Ratio"),"ratio",":1"],[text("Merkez","Center"),"center"," mm"]];
      output.innerHTML = '<div><b></b><b>A</b><b>B</b></div>'+rows.map(([name,key,unit]) =>
        "<div><b>"+name+"</b>"+pairs.map(p=>"<span>"+formatResult(key,p[key])+unit+"</span>").join("")+"</div>").join("");
    } catch {
      if (request === version) output.textContent = text("İki geçerli düz dişli çifti dosyası seçin.", "Select two valid spur gear pair files.");
    }
  };
})();
