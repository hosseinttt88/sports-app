let panel = null;

async function adminSend(admin) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ initData, admin })
  });
  const data = await res.json();
  if (!res.ok) {
    document.getElementById("msg").textContent = "خطا: " + data.error;
    return;
  }
  show(data);
  document.getElementById("msg").textContent = data.message || "";
}

function buildPanel() {
  const toggle = document.createElement("button");
  toggle.textContent = "⚙️ مدیریت";
  toggle.style.width = "100%";
  panel = document.createElement("div");
  panel.style.display = "none";
  toggle.onclick = () =>
    panel.style.display = panel.style.display === "none" ? "" : "none";

  panel.innerHTML = `
    <p id="msg"></p>
    <h2>بازی جدید</h2>
    <input id="home" placeholder="تیم اول">
    <input id="away" placeholder="تیم دوم">
    <input id="oh" placeholder="ضریب تیم اول مثل 2.1" inputmode="decimal">
    <input id="od" placeholder="ضریب مساوی (بسکتبال: خالی)" inputmode="decimal">
    <input id="oa" placeholder="ضریب تیم دوم" inputmode="decimal">
    <input id="when" type="datetime-local">
    <button id="add">افزودن بازی</button>
    <h2>ثبت نتیجه</h2>
    <select id="rm"></select>
    <select id="rr">
      <option value="0">برد تیم اول</option>
      <option value="1">مساوی</option>
      <option value="2">برد تیم دوم</option>
    </select>
    <button id="save">ثبت نتیجه</button>
    <h2>WinCoin</h2>
    <input id="uid" placeholder="ID کاربر" inputmode="numeric">
    <input id="amt" placeholder="مبلغ" inputmode="numeric">
    <button id="dep">واریز</button>
    <button id="wd">برداشت</button>`;

  panel.querySelectorAll("input, select, button").forEach(el => {
    el.style.cssText = "width:100%;box-sizing:border-box;padding:10px;margin:4px 0;border-radius:8px";
  });
  document.getElementById("sponsor").before(toggle, panel);

  const val = id => document.getElementById(id).value.trim();
  const odd = id => val(id) ? Math.round(Number(val(id)) * 10) : null;

  document.getElementById("add").onclick = () => adminSend({
    type: "addMatch", home: val("home"), away: val("away"),
    oh: odd("oh"), od: odd("od"), oa: odd("oa"),
    starts_at: val("when") + "+03:30"
  });
  document.getElementById("save").onclick = () => {
    if (confirm("نتیجه ثبت شود؟"))
      adminSend({ type: "setResult", matchId: val("rm"), result: Number(val("rr")) });
  };
  const coins = sign => adminSend({
    type: "adjust", userId: Number(val("uid")), amount: sign * Number(val("amt"))
  });
  document.getElementById("dep").onclick = () => coins(1);
  document.getElementById("wd").onclick = () => coins(-1);
}

const showBeforeAdmin = show;
show = data => {
  showBeforeAdmin(data);
  if (!data.isAdmin) return;
  if (!panel) buildPanel();
  document.getElementById("rm").innerHTML = data.matches
    .map(m => `<option value="${m.id}">${m.home} - ${m.away}</option>`).join("");
};
let allMatches = [];
const buildBeforeEdit = buildPanel;
buildPanel = () => {
  buildBeforeEdit();
  const style = "width:100%;box-sizing:border-box;padding:10px;margin:4px 0;border-radius:8px";
  const el = id => document.getElementById(id);

  const pick = document.createElement("select");
  pick.id = "em";
  pick.style.cssText = style;
  el("home").before(pick);

  const save = document.createElement("button");
  save.textContent = "ذخیره تغییرات بازی";
  save.style.cssText = style;
  el("add").after(save);

  pick.onchange = () => {
    const m = allMatches.find(x => x.id === pick.value);
    if (!m) return;
    el("home").value = m.home;
    el("away").value = m.away;
    ["oh", "od", "oa"].forEach((id, i) =>
      el(id).value = m.odds[i] === null ? "" : m.odds[i] / 10);
    el("when").value = new Date(Date.parse(m.starts_at) + 3.5 * 3600000)
      .toISOString().slice(0, 16);
  };

  save.onclick = () => {
    if (!pick.value) return;
    const odd = id => el(id).value ? Math.round(Number(el(id).value) * 10) : null;
    adminSend({
      type: "editMatch", matchId: pick.value,
      home: el("home").value, away: el("away").value,
      oh: odd("oh"), od: odd("od"), oa: odd("oa"),
      starts_at: el("when").value + "+03:30"
    });
  };
};

const showBeforeEdit = show;
show = data => {
  showBeforeEdit(data);
  if (!data.isAdmin) return;
  allMatches = data.matches;
  document.getElementById("em").innerHTML =
    `<option value="">انتخاب بازی برای ویرایش</option>` +
    allMatches.map(m => `<option value="${m.id}">${m.home} - ${m.away}</option>`).join("");
};
const buildBeforeDelete = buildPanel;
buildPanel = () => {
  buildBeforeDelete();
  const del = document.createElement("button");
  del.textContent = "🗑 حذف بازی انتخاب‌شده";
  del.style.cssText = "width:100%;padding:10px;margin:4px 0;border-radius:8px;background:#c0392b";
  document.getElementById("em").after(del);
  del.onclick = () => {
    const id = document.getElementById("em").value;
    if (id && confirm("این بازی و شرط‌هایش حذف شود؟"))
      adminSend({ type: "deleteMatch", matchId: id });
  };
};
const buildBeforeImport = buildPanel;
buildPanel = () => {
  buildBeforeImport();
  const b = document.createElement("button");
  b.textContent = "⬇️ دریافت بازی‌های امروز و فردا";
  b.style.cssText = "width:100%;padding:10px;margin:4px 0;border-radius:8px;background:#27ae60";
  b.onclick = () => adminSend({ type: "import" });
  document.getElementById("msg").after(b);
};
const buildBeforeResults = buildPanel;
buildPanel = () => {
  buildBeforeResults();
  const b = document.createElement("button");
  b.textContent = "✅ دریافت نتیجه‌ها";
  b.style.cssText = "width:100%;padding:10px;margin:4px 0;border-radius:8px;background:#2980b9";
  b.onclick = () => adminSend({ type: "results" });
  document.getElementById("msg").after(b);
};
const buildBeforeSuspend = buildPanel;
buildPanel = () => {
  buildBeforeSuspend();
  const b = document.createElement("button");
  b.textContent = "🔒 بستن / باز کردن موقت";
  b.style.cssText = "width:100%;padding:10px;margin:4px 0;border-radius:8px;background:#e67e22";
  b.onclick = () => {
    const id = document.getElementById("em").value;
    if (id) adminSend({ type: "suspend", matchId: id });
  };
  document.getElementById("em").after(b);
};