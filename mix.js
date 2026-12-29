let mixPanel = null;
const mixStyle = "width:100%;box-sizing:border-box;padding:10px;margin:4px 0;border-radius:8px";

function buildMix() {
  const toggle = document.createElement("button");
  toggle.textContent = "🎫 شرط ترکیبی";
  toggle.style.cssText = mixStyle + ";background:#8e44ad";
  mixPanel = document.createElement("div");
  mixPanel.style.display = "none";
  toggle.onclick = () =>
    mixPanel.style.display = mixPanel.style.display === "none" ? "" : "none";
  document.getElementById("sponsor").after(toggle, mixPanel);
}

function renderMix(data) {
  mixPanel.innerHTML = `<div id="legs"></div>
    <input id="mixStake" type="number" value="100" min="10" style="${mixStyle}">
    <p id="mixInfo"></p>
    <button id="mixSend" style="${mixStyle};background:#ffd54a;color:#0f1720">ثبت برگه</button>
    <p id="mixMsg">${data.message && data.message.includes("برگه") ? data.message : ""}</p>
    <h2>برگه‌های من</h2><div id="mySlips"></div>`;

  const el = id => document.getElementById(id);
  const labels = m => ["برد " + m.home, "مساوی", "برد " + m.away];
  const open = data.matches.filter(m => !m.closed);

  open.forEach(m => {
    const select = document.createElement("select");
    select.dataset.id = m.id;
    select.style.cssText = mixStyle;
    select.innerHTML = `<option value="">${m.home} - ${m.away} (انتخاب نشده)</option>` +
      [0, 1, 2].filter(i => m.odds[i] !== null)
        .map(i => `<option value="${i}">${labels(m)[i]} (${m.odds[i] / 10})</option>`).join("");
    el("legs").appendChild(select);
  });

  const chosen = () => Array.from(el("legs").children).filter(s => s.value !== "")
    .map(s => ({ matchId: s.dataset.id, choice: Number(s.value) }));

  const update = () => {
    const total = chosen().reduce((t, l) =>
      t * open.find(m => m.id === l.matchId).odds[l.choice] / 10, 1);
    const win = Math.floor(Number((total * el("mixStake").value).toFixed(6)));
    el("mixInfo").textContent = chosen().length < 2
      ? "حداقل ۲ بازی انتخاب کن"
      : `ضریب کل: ${total.toFixed(2)} | برد احتمالی: ${win}`;
  };
  el("legs").onchange = update;
  el("mixStake").oninput = update;
  update();

  el("mixSend").onclick = async () => {
    const stake = Number(el("mixStake").value);
    if (chosen().length < 2 || !Number.isInteger(stake) || stake < 10 || stake > data.score) {
      el("mixMsg").textContent = "حداقل ۲ بازی و مبلغی در حد موجودی لازم است";
      return;
    }
    el("mixSend").disabled = true;
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData, legs: chosen(), stake })
    });
    if (res.ok) show(await res.json());
    else el("mixMsg").textContent = "خطا " + res.status;
  };

  el("mySlips").innerHTML = data.slips.map(s => {
    const lines = s.items.map(i => {
      const m = data.matches.find(x => x.id === i.match_id);
      return m ? `<br>${m.home} - ${m.away}: ${labels(m)[i.choice]}` : "";
    }).join("");
    const status = s.status === "won" ? `✅ بردی: ${s.payout}`
      : s.status === "lost" ? "❌ باختی" : `⏳ برد احتمالی: ${s.payout}`;
    return `<p>مبلغ: ${s.stake}${lines}<br>${status}</p><hr>`;
  }).join("") || "<p>هنوز برگه‌ای نداری</p>";
}

const showBeforeMix = show;
show = data => {
  showBeforeMix(data);
  if (!mixPanel) buildMix();
  renderMix(data);
};