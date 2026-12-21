import { getStore } from "@netlify/blobs";
import { randomUUID, timingSafeEqual } from "node:crypto";

const TYPES = ["Eau", "Électricité", "Télécoms", "Voirie"];
const STATUTS = ["Reçu", "Transmis", "Résolu", "Rejeté"];

const isAdmin = (req) => {
  const a = Buffer.from(req.headers.get("x-password") || "");
  const b = Buffer.from(process.env.ADMIN_PASSWORD || "");
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
};
const clean = (v, n) => String(v ?? "").trim().slice(0, n);
const pub = ({ telephone, ...r }) => r;

export default async (req) => {
  const store = getStore({ name: "signalements", consistency: "strong" });
  const admin = isAdmin(req);
  if (req.headers.has("x-password") && !admin)
    return Response.json({ erreur: "Mot de passe incorrect" }, { status: 401 });

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const all = (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" }))))
      .filter(Boolean).sort((a, b) => b.date.localeCompare(a.date));
    return Response.json(admin ? all : all.filter((r) => r.statut !== "Rejeté").map(pub));
  }

  const d = await req.json().catch(() => ({}));
  if (req.method === "POST") {
    const r = {
      id: randomUUID().slice(0, 8).toUpperCase(), type: d.type,
      quartier: clean(d.quartier, 80), description: clean(d.description, 300),
      telephone: clean(d.telephone, 20), statut: "Reçu", date: new Date().toISOString(),
    };
    if (!TYPES.includes(r.type) || !r.quartier || !r.description || !r.telephone)
      return Response.json({ erreur: "Remplissez tous les champs" }, { status: 400 });
    await store.setJSON(r.id, r);
    return Response.json(pub(r), { status: 201 });
  }

  if (req.method === "PATCH" && admin) {
    const r = await store.get(clean(d.id, 8), { type: "json" });
    if (!r || !STATUTS.includes(d.statut))
      return Response.json({ erreur: "Demande invalide" }, { status: 400 });
    r.statut = d.statut;
    await store.setJSON(r.id, r);
    return Response.json(r);
  }
  return Response.json({ erreur: "Non autorisé" }, { status: 405 });
};
export const config = { path: "/api/signalements" };

export const config = { path: "/api/signalements" };
