const API = "https://rpzhhlyrtdwbhliokxce.supabase.co/functions/v1/api";
const initData = window.Telegram?.WebApp?.initData || "";

async function send(matchId, choice) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ initData, matchId, choice })
  });
  if (!res.ok) {
    document.getElementById("matches").textContent =
      "خطا " + res.status + " - اپ را ببند و دوباره از تلگرام باز کن";
    return;
  }
  show(await res.json());
}

function show(data) {
  document.getElementById("score").textContent = data.score;
  document.getElementById("leaderboard").innerHTML =
    data.leaderboard.map(p => `<li>${p.name}: ${p.score}</li>`).join("");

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

    [0, 1, 2].filter(i => match.odds[i] !== null).forEach(i => {
      const button = document.createElement("button");
      button.textContent = `${labels[i]} (${match.odds[i] / 10})`;
      button.disabled = Boolean(played) || match.closed;
      button.onclick = () => {
        box.querySelectorAll("button").forEach(b => b.disabled = true);
        send(match.id, i);
      };
      box.appendChild(button);
    });

    if (played) {
      let icon = "⏳";
      if (played.result !== null) icon = played.choice === played.result ? "✅" : "❌";
      box.insertAdjacentHTML("beforeend",
        `<p>انتخاب تو: ${labels[played.choice]} ${icon}</p>`);
    }
    list.appendChild(box);
  });
}

send();