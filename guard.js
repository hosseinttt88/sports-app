let lastData = null;
const realFetch = window.fetch.bind(window);
window.fetch = (url, options) => {
  if (url === API && options?.body && lastData) {
    const body = JSON.parse(options.body);
    const seen = (id, c) => lastData.matches.find(m => m.id === id)?.odds[c];
    if (body.matchId) body.odds = seen(body.matchId, body.choice);
    if (body.legs) body.legs = body.legs.map(l => ({ ...l, odds: seen(l.matchId, l.choice) }));
    options = { ...options, body: JSON.stringify(body) };
  }
  return realFetch(url, options);
};

const showBeforeGuard = show;
show = data => {
  showBeforeGuard(data);
  lastData = data;
  if (data.betMessage) alert(data.betMessage);
};