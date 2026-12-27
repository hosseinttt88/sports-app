const API = "https://rpzhhlyrtdwbhliokxce.supabase.co/functions/v1/api";
const initData = window.Telegram?.WebApp?.initData || "";
const matches = [
  { id: "m1", home: "پرسپولیس", away: "استقلال", odds: [21, 30, 33] },
  { id: "m2", home: "رئال مادرید", away: "بارسلونا", odds: [19, 35, 36] },
  { id: "m3", home: "لیکرز", away: "سلتیکس", odds: [18, null, 20] }
];

async function send(matchId, choice) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ initData, matchId, choice })
  });
  if (!res.ok) {
    document.getElementById("matches").textContent =
      "خطا " + res.status + " - اپ را از داخل تلگرام باز کن";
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
  matches.forEach(match => {
    const box = document.createElement("div");
    box.innerHTML = `<p>${match.home} - ${match.away}</p>`;
    const labels = ["برد " + match.home, "مساوی", "برد " + match.away];
    const played = data.mine.find(r => r.match_id === match.id);

    [0, 1, 2].filter(i => match.odds[i] !== null).forEach(i => {
      const button = document.createElement("button");
      button.textContent = `${labels[i]} (${match.odds[i] / 10})`;
      button.disabled = Boolean(played);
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