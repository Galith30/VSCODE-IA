import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { COOKIE_ACTIVITE, creerActivite } from "@/lib/comptes/activite";
import { ouvrirSession } from "@/lib/donnees/comptes";
import { updateSession } from "@/lib/supabase/proxy";

// Fermer le navigateur déconnecte : un cookie sans durée disparaît avec lui.
// Aucune connexion à Supabase : ses réponses sont imitées ici.

const { magasin } = vi.hoisted(() => ({
  magasin: { getAll: vi.fn(), set: vi.fn() },
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => magasin }));

const COOKIE = "sb-essai-auth-token";
const base64 = (valeur: object) =>
  Buffer.from(JSON.stringify(valeur)).toString("base64url");
const session = (fin: number, taille = 0) => ({
  access_token: `${base64({ alg: "HS256", typ: "JWT" })}.${base64({ sub: "1", exp: fin, session_id: "s1", taille: "x".repeat(taille) })}.x`,
  refresh_token: "jeton",
  token_type: "bearer",
  expires_in: 3600,
  expires_at: fin,
  user: { id: "1" },
});
const dansUneHeure = () => Math.floor(Date.now() / 1000) + 3600;

beforeEach(() => {
  vi.stubEnv("SECRET_CODES_ESPACE", "a".repeat(32));
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://essai.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "cle-factice");
  magasin.getAll.mockReturnValue([]);
  magasin.set.mockReset();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const requete = (cookies: string) =>
  new NextRequest("http://localhost:3000/", {
    headers: { cookie: `${cookies}; ${COOKIE_ACTIVITE}=${creerActivite("s1")}`, "sec-fetch-dest": "document" },
  });

// Une longue session est rangée dans plusieurs cookies : aucun n'est oublié.
it.each([0, 4000])("à la connexion, les cookies n'ont pas de durée (%s)", async (taille) => {
  vi.stubGlobal("fetch", async () => Response.json(session(dansUneHeure(), taille)));
  expect(
    await ouvrirSession({ email: "lea@example.invalid", motDePasse: "x" }),
  ).toBeNull();

  const ecrits = magasin.set.mock.calls;
  expect(ecrits.map(([nom]) => nom)).toContain(COOKIE_ACTIVITE);
  expect(ecrits.length).toBeGreaterThan(taille ? 1 : 0);
  for (const [nom, valeur, options] of ecrits) {
    expect([COOKIE_ACTIVITE, COOKIE, `${COOKIE}.0`, `${COOKIE}.1`, `${COOKIE}.2`]).toContain(nom);
    expect(valeur).not.toBe("");
    expect(options).toMatchObject({ path: "/", sameSite: "lax" });
    expect(options).not.toHaveProperty("maxAge");
    expect(options).not.toHaveProperty("expires");
  }
});

it("quand le portier prolonge la session, non plus", async () => {
  vi.stubGlobal("fetch", async (adresse: string | URL) =>
    String(adresse).includes("/token")
      ? Response.json(session(dansUneHeure()))
      : Response.json({ id: "1" }),
  );
  const reponse = await updateSession(
    requete(`${COOKIE}=base64-${base64(session(1))}`),
  );
  const ecrits = reponse.headers
    .getSetCookie()
    .filter((ecrit) => ecrit.startsWith(COOKIE));
  expect(ecrits).toHaveLength(1);
  expect(ecrits[0]).toContain(`${COOKIE}=base64-`);
  expect(ecrits[0]).not.toMatch(/max-age|expires/i);
});

it("effacer un cookie marche toujours", async () => {
  vi.stubGlobal("fetch", async () =>
    Response.json(
      { code: "refresh_token_not_found", message: "x" },
      { status: 400 },
    ),
  );
  const reponse = await updateSession(
    requete(`${COOKIE}=base64-${base64(session(1))}`),
  );
  expect(reponse.headers.getSetCookie().join()).toMatch(
    new RegExp(`${COOKIE}=;.*(Max-Age=0|1970)`, "i"),
  );
});
