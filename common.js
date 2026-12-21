const API = "/api/signalements";
async function call(method = "GET", body, password) {
  const headers = { "content-type": "application/json" };
  if (password) headers["x-password"] = password;
  const res = await fetch(API, { method, headers, body: body && JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.erreur);
  return data;
}
function card(r, i) {
  const a = document.createElement("article");
  a.style.animationDelay = Math.min(i, 8) * 80 + "ms";
  const h = document.createElement("b");
  h.textContent = `${r.type} à ${r.quartier}, dossier ${r.id}`;
  const p = document.createElement("div");
  p.textContent = r.description;
  const s = document.createElement("small");
  s.textContent = `Statut : ${r.statut}` + (r.telephone ? `, tél. ${r.telephone}` : "");
  a.append(h, p, s);
  return a;
}
function say(text) {
  const m = document.getElementById("msg");
  m.textContent = text;
  m.className = ""; void m.offsetWidth; m.className = "pop";
}
