/* WL task flow: link-gated validation, progress, localStorage persistence */
/* WL task flow: link-gated validation, progress, localStorage persistence */
(function () {
  const $ = (id) => document.getElementById(id);
  const form = $("wlForm");
  const tasks = [1, 2, 3, 4].map((n) => $("task" + n));
  const progFill = $("progFill"), progText = $("progText");
  const submitBtn = $("submitBtn");
  const KEY = "robinWL";

  // ===== Google Sheets endpoint =====
  // تم ربط الرابط الخاص بك هنا بنجاح ليرسل البيانات مباشرة إلى الجدول
  const SHEET_ENDPOINT = "https://script.google.com/macros/s/AKfycbxD7_FtKH1HF8ij7borwALyo0S0H3dINhtGHatPwCpIczy2A2o45oy3lm153gJD0KGD/exec";

  function sendToSheet(entry) {
    if (!SHEET_ENDPOINT || SHEET_ENDPOINT.indexOf("PASTE_YOUR") === 0) return Promise.resolve();
    const body = new URLSearchParams({
      username: entry.username,
      retweet: entry.retweet,
      proof: entry.proof,
      wallet: entry.wallet,
    });
    // no-cors + form-encoded body = a "simple" request: no preflight, reaches the sheet.
    return fetch(SHEET_ENDPOINT, { method: "POST", mode: "no-cors", body })
      .catch((err) => { console.warn("Sheet submit failed:", err); });
  }

  const RE_USER = /^@?\w{1,15}$/;
  const RE_PROOF = /^https?:\/\/(www\.)?(x|twitter)\.com\/[^/]+\/status\/\d+/i;
  const RE_WALLET = /^0x[a-fA-F0-9]{40}$/;

  // each flag must be true for its task to count
  const state = { follow: false, rt: false, comment: false, wallet: false };
  // links that must be opened before the matching field unlocks
  const opened = { follow: false, rt: false, comment: false };

  function setDone(i, done) {
    tasks[i].classList.toggle("done", done);
    tasks[i].querySelector(".check").innerHTML = done ? "[ &#10004; ]" : "[ &nbsp; ]";
  }

  function refresh() {
    setDone(0, state.follow);
    setDone(1, state.rt);
    setDone(2, state.comment);
    setDone(3, state.wallet);
    const n = Object.values(state).filter(Boolean).length;
    progFill.style.width = (n / 4) * 100 + "%";
    progText.textContent = n + " / 4";
    submitBtn.disabled = n < 4;
  }

  // unlock an input once its required link has been opened
  function unlock(input, hint, unlockedMsg) {
    input.disabled = false;
    input.classList.remove("locked");
    hint.classList.remove("err");
    hint.textContent = unlockedMsg;
    hint.dataset.base = unlockedMsg;
  }

  function bindInput(input, hint, re, key, errMsg) {
    input.addEventListener("input", () => {
      if (input.disabled) return;
      const v = input.value.trim();
      const ok = re.test(v);
      state[key] = ok;
      input.classList.toggle("bad", v.length > 0 && !ok);
      hint.classList.toggle("err", v.length > 0 && !ok);
      hint.textContent = v.length > 0 && !ok ? errMsg : hint.dataset.base;
      refresh();
    });
    hint.dataset.base = hint.textContent;
  }

  bindInput($("username"), $("usernameHint"), RE_USER, "follow",
    "That doesn't look like an X handle — letters, numbers, _ (max 15).");
  bindInput($("proof"), $("proofHint"), RE_PROOF, "comment",
    "Link must look like https://x.com/you/status/123... (link to your reply).");
  bindInput($("rtlink"), $("rtHint"), RE_PROOF, "rt",
    "Link must look like https://x.com/you/status/123... (link to your retweet).");
  bindInput($("wallet"), $("walletHint"), RE_WALLET, "wallet",
    "Address must start with 0x followed by 40 hex characters.");

  // ---- TASK 1: opening the follow link unlocks the username field ----
  $("followBtn").addEventListener("click", () => {
    opened.follow = true;
    unlock($("username"), $("usernameHint"), "Your X (Twitter) handle, e.g. @RobinFan123");
    $("username").focus();
  });

  // ---- TASK 2: must retweet, then request + paste the retweet link ----
  $("rtBtn").addEventListener("click", () => {
    opened.rt = true;
    $("reqRtBtn").disabled = false;
    $("rtHint").textContent = "Now tap REQUEST RETWEET LINK, then paste your retweet's link.";
    $("rtHint").dataset.base = $("rtHint").textContent;
  });
  $("reqRtBtn").addEventListener("click", () => {
    if (!opened.rt) return;
    $("rtLinkRow").style.display = "flex";
    unlock($("rtlink"), $("rtHint"), "Paste the direct link to YOUR retweet / repost.");
    $("rtlink").focus();
  });

  // ---- TASK 3: opening the comment link unlocks the proof field ----
  $("cmBtn").addEventListener("click", () => {
    opened.comment = true;
    unlock($("proof"), $("proofHint"), "Paste the direct link to your reply.");
  });

  // ---- submit ----
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (submitBtn.disabled) return;
    const entry = {
      username: $("username").value.trim().replace(/^@?/, "@"),
      retweet: $("rtlink").value.trim(),
      proof: $("proof").value.trim(),
      wallet: $("wallet").value.trim(),
      date: new Date().toISOString(),
    };
    localStorage.setItem(KEY, JSON.stringify(entry));
    sendToSheet(entry);
    showSuccess(entry);
  });

  function showSuccess(entry) {
    form.style.display = "none";
    document.querySelector(".progress-wrap").style.display = "none";
    const box = $("successBox");
    box.style.display = "block";
    const bot = $("successBot");
    const img = document.createElement("img");
    img.src = "robins/robin-3.png";
    img.alt = "Robin";
    img.onerror = () => { bot.innerHTML = RobinPix.render(RobinPix.VARIANTS[0]); };
    bot.innerHTML = "";
    bot.appendChild(img);
    const short = entry.wallet.slice(0, 6) + "..." + entry.wallet.slice(-4);
    $("summary").innerHTML =
      `<b>X USER</b> &nbsp;${entry.username}<br>` +
      `<b>RETWEET</b> &nbsp;&#10004; link saved<br>` +
      `<b>COMMENT</b> &nbsp;&#10004; link saved<br>` +
      `<b>WALLET</b> &nbsp;${short}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $("editBtn").addEventListener("click", () => {
    $("successBox").style.display = "none";
    form.style.display = "block";
    document.querySelector(".progress-wrap").style.display = "block";
  });

  // restore previous submission
  const saved = localStorage.getItem(KEY);
  if (saved) {
    try {
      const e = JSON.parse(saved);
      opened.follow = opened.rt = opened.comment = true;
      unlock($("username"), $("usernameHint"), "Your X (Twitter) handle, e.g. @RobinFan123");
      $("reqRtBtn").disabled = false;
      $("rtLinkRow").style.display = "flex";
      unlock($("rtlink"), $("rtHint"), "Paste the direct link to YOUR retweet / repost.");
      unlock($("proof"), $("proofHint"), "Paste the direct link to your reply.");
      $("username").value = e.username || "";
      $("rtlink").value = e.retweet || "";
      $("proof").value = e.proof || "";
      $("wallet").value = e.wallet || "";
      state.follow = RE_USER.test(e.username || "");
      state.rt = RE_PROOF.test(e.retweet || "");
      state.comment = RE_PROOF.test(e.proof || "");
      state.wallet = RE_WALLET.test(e.wallet || "");
      refresh();
      showSuccess(e);
      return;
    } catch (_) { /* corrupted entry — start fresh */ }
  }
  refresh();
})();