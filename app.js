const API = "https://rpzhhlyrtdwbhliokxce.supabase.co/functions/v1/api";
const initData = window.Telegram?.WebApp?.initData || "";
const myId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id || "-";

async function send(matchId, choice, stake) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ initData, matchId, choice, stake })
  });
  if (!res.ok) {
    document.getElementById("matches").textContent =
      "خطا " + res.status + " - اپ را ببند و دوباره از تلگرام باز کن";
    return;
  }
  show(await res.json());
}

function show(data) {
  document.getElementById("score").parentElement.innerHTML =
    `🪙 موجودی من: <span id="score">${data.score}</span> WinCoin<br><small>ID: ${myId}</small>`;
  document.getElementById("leaderboard").innerHTML =
    data.leaderboard.map(p => `<li>${p.name}: ${p.score} 🪙</li>`).join("");

  const list = document.getElementById("matches");
  list.innerHTML = "";
  data.matches.forEach(match => {
    const time = new Date(match.starts_at).toLocaleString("fa-IR", {
      timeZone: "Asia/Tehran", month: "long", day: "numeric",
      hour: "2-digit", minute: "2-digit"
    });
    const box = document.createElement("div");
    box.innerHTML = `<p>${match.home} - ${match.away}</p>
      <p>${time}${match.closed ? " 🔒 بسته شد" : ""}</p>`;
    const labels = ["برد " + match.home, "مساوی", "برد " + match.away];
    const played = data.mine.find(r => r.match_id === match.id);

    if (played) {
      const odds = played.odds ?? match.odds[played.choice];
      const win = Math.floor(played.stake * odds / 10);
      let status = `⏳ برد احتمالی: ${win}`;
      if (played.result !== null)
        status = played.choice === played.result ? `✅ بردی: ${win}` : "❌ باختی";
      box.insertAdjacentHTML("beforeend",
        `<p>${labels[played.choice]} | مبلغ: ${played.stake}</p><p>${status}</p>`);
    } else if (!match.closed) {
      const input = document.createElement("input");
      input.type = "number";
      input.min = 10;
      input.value = 100;
      input.style.cssText = "width:120px;padding:8px;border-radius:8px;text-align:center";
      box.insertAdjacentHTML("beforeend", "<p>مبلغ (حداقل ۱۰):</p>");
      box.appendChild(input);
      const row = document.createElement("div");
      box.appendChild(row);

      const buttons = [0, 1, 2].filter(i => match.odds[i] !== null).map(i => {
        const button = document.createElement("button");
        button.style.whiteSpace = "pre-line";
        const update = () => {
          const win = Math.floor(Number(input.value) * match.odds[i] / 10);
          button.textContent = `${labels[i]}\nضریب ${match.odds[i] / 10}\nبرد: ${win}`;
        };
        update();
        input.addEventListener("input", update);
        button.onclick = () => {
          const stake = Number(input.value);
          if (!Number.isInteger(stake) || stake < 10 || stake > data.score) {
            input.style.background = "#ff8a80";
            return;
          }
          buttons.forEach(b => b.disabled = true);
          send(match.id, i, stake);
        };
        row.appendChild(button);
        return button;
      });
    }
    list.appendChild(box);
  });
}

send();
let tab = "open";
const gameList = document.getElementById("matches");
const bar = document.createElement("div");
gameList.before(bar);

function filterGames() {
  Array.from(gameList.children).forEach(box => {
    const isOpen = box.querySelector("input") !== null;
    const isMine = box.textContent.includes("| مبلغ:");
    box.style.display = (tab === "open" ? isOpen : isMine) ? "" : "none";
  });
}

[["open", "بازی‌های باز"], ["mine", "شرط‌های من"]].forEach(([key, title]) => {
  const b = document.createElement("button");
  b.textContent = title;
  b.style.width = "calc(50% - 6px)";
  b.onclick = () => { tab = key; filterGames(); };
  bar.appendChild(b);
});

const oldShow = show;
show = data => { oldShow(data); filterGames(); };
const oldFilter = filterGames;
filterGames = () => {
  oldFilter();
  Array.from(bar.children).forEach((b, i) => {
    const active = (i === 0) === (tab === "open");
    b.style.background = active ? "#ffd54a" : "#2c3e50";
    b.style.color = active ? "#0f1720" : "#fff";
  });
};