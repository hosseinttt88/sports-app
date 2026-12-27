const matches = [
  { home: "پرسپولیس", away: "استقلال", odds: [21, 30, 33] },
  { home: "رئال مادرید", away: "بارسلونا", odds: [19, 35, 36] },
  { home: "لیکرز", away: "سلتیکس", odds: [18, null, 20] }
];
let score = Number(localStorage.getItem("score")) || 0;
document.getElementById("score").textContent = score;

const user = window.Telegram?.WebApp?.initDataUnsafe?.user;
const myName = (user?.first_name || "من").replace(/[<>&]/g, "");

function showLeaderboard() {
  const players = [
    { name: "علی", score: 80 },
    { name: "سارا", score: 45 },
    { name: myName, score: score }
  ];
  players.sort((a, b) => b.score - a.score);
  document.getElementById("leaderboard").innerHTML =
    players.map(p => `<li>${p.name}: ${p.score}</li>`).join("");
}

matches.forEach(match => {
  const box = document.createElement("div");
  box.innerHTML = `<p>${match.home} - ${match.away}</p>`;
  const labels = ["برد " + match.home, "مساوی", "برد " + match.away];
  const choices = [0, 1, 2].filter(i => match.odds[i] !== null);
  const key = "played_" + match.home;

  choices.forEach(i => {
    const button = document.createElement("button");
    button.textContent = `${labels[i]} (${match.odds[i] / 10})`;
    button.onclick = () => {
      const result = choices[Math.floor(Math.random() * choices.length)];
      const win = result === i;
      if (win) score += match.odds[i];
      localStorage.setItem("score", score);
      document.getElementById("score").textContent = score;
      box.querySelectorAll("button").forEach(b => b.disabled = true);
      box.insertAdjacentHTML("beforeend",
        `<p>نتیجه: ${labels[result]} ${win ? "✅" : "❌"}</p>`);
      localStorage.setItem(key, box.innerHTML);
      showLeaderboard();
    };
    box.appendChild(button);
  });

  if (localStorage.getItem(key)) box.innerHTML = localStorage.getItem(key);
  document.getElementById("matches").appendChild(box);
});

showLeaderboard();