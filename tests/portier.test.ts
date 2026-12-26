import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { COOKIE_ACTIVITE, creerActivite } from "@/lib/comptes/activite";
import { updateSession } from "@/lib/supabase/proxy";

vi.mock("server-only", () => ({}));

// Aucune connexion à Supabase : ses réponses sont imitées ici.
const COOKIE = "sb-essai-auth-token";

function requete(methode = "GET", adresse = "/", destination = "document", fin = 1) {
  const base64 = (valeur: object) =>
    Buffer.from(JSON.stringify(valeur)).toString("base64url");
  const jeton = `${base64({ alg: "HS256", typ: "JWT" })}.${base64({ sub: "1", exp: fin, session_id: "s1" })}.x`;
  // Une session dont le jeton est périmé : Supabase doit la prolonger.
  const session = base64({
    access_token: jeton,
    refresh_token: "ancien",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: fin,
    user: { id: "1" },
  });
  return new NextRequest(`http://localhost:3000${adresse}`, {
    method: methode,
    headers: {
      cookie: `${COOKIE}=base64-${session}; ${COOKIE_ACTIVITE}=${creerActivite("s1")}`,
      "sec-fetch-dest": destination,
    },
  });
}

function supabaseRepond(statut: number, code: string) {
  vi.stubGlobal("fetch", async () =>
    Response.json({ code, message: code }, { status: statut }),
  );
}

beforeEach(() => {
  vi.stubEnv("SECRET_CODES_ESPACE", "a".repeat(32));
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://essai.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "cle-factice");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it.each([
  ["GET", "/"],
  ["POST", "/"],
  ["GET", "/connexion"],
])("garde la session si Supabase est trop sollicité : %s %s", async (methode, adresse) => {
  supabaseRepond(429, "over_request_rate_limit");
  const reponse = await updateSession(requete(methode, adresse));

  expect(reponse.headers.get("location")).toBeNull();
  expect(reponse.cookies.getAll()).toEqual([]);
  expect(reponse.headers.get("x-middleware-request-cookie")).toContain(
    `${COOKIE}=base64-`,
  );
});

it("renvoie vers la connexion si la session est vraiment fermée", async () => {
  supabaseRepond(400, "refresh_token_not_found");
  const reponse = await updateSession(requete());

  expect(reponse.headers.get("location")).toContain("message=session-expiree");
  expect(reponse.cookies.get(COOKIE)?.value).toBe("");
});

it("ne perd pas le message si une page se charge en arrière-plan avant le clic", async () => {
  supabaseRepond(400, "refresh_token_not_found");
  const accueil = await updateSession(requete("GET", "/", "empty"));
  const connexion = await updateSession(requete("GET", "/connexion", "empty"));

  expect(accueil.headers.get("location")).toContain("message=session-expiree");
  expect(accueil.cookies.getAll()).toEqual([]);
  expect(connexion.cookies.getAll()).toEqual([]);
});

it.each([
  ["/mot-de-passe-oublie", null],
  ["/nouveau-mot-de-passe?jeton=x", null],
  ["/connexion", "http://localhost:3000/"],
])("connecté, %s mène à %s", async (adresse, destination) => {
  vi.stubGlobal("fetch", async () => Response.json({ id: "1", aud: "authenticated" }));
  const demain = Math.floor(Date.now() / 1000) + 86_400;
  const reponse = await updateSession(requete("GET", adresse, "document", demain));
  expect(reponse.headers.get("location")).toBe(destination);
});
