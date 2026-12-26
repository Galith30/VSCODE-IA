import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/connexion/route";
import {
  COOKIE_ACTIVITE,
  creerActivite,
  lireActivite,
} from "@/lib/comptes/activite";
import { creerSuiviConnexion } from "@/lib/comptes/suivi-connexion";
import { updateSession } from "@/lib/supabase/proxy";

const { magasin } = vi.hoisted(() => ({
  magasin: { get: vi.fn(), getAll: vi.fn(), set: vi.fn() },
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => magasin }));

const MINUTE = 60_000;
const COOKIE = "sb-essai-auth-token";
const base64 = (valeur: object) =>
  Buffer.from(JSON.stringify(valeur)).toString("base64url");
const il_y_a = (minutes: number, session = "s1") =>
  creerActivite(session, Date.now() - minutes * MINUTE);

let appels: string[];
beforeEach(() => {
  appels = [];
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://essai.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "cle-factice");
  vi.stubEnv("SECRET_CODES_ESPACE", "a".repeat(32));
  vi.stubGlobal("fetch", async (adresse: string | URL) => {
    appels.push(String(adresse));
    return Response.json({ id: "1", aud: "authenticated" });
  });
  magasin.set.mockReset();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("le repère d'activité", () => {
  it("vaut 30 minutes, pas une de plus", () => {
    expect(lireActivite(il_y_a(29))).toMatchObject({ etat: "active", session: "s1" });
    expect(lireActivite(il_y_a(30))).toEqual({ etat: "expiree" });
  });

  it("ne peut être ni inventé, ni modifié", () => {
    const [, session, signature] = il_y_a(40).split(".");
    expect(lireActivite(`${Date.now()}.${session}.${signature}`)).toBeNull();
    for (const faux of [undefined, "", "x", "1.2.3", `${Date.now()}.s1.`]) {
      expect(lireActivite(faux)).toBeNull();
    }
  });
});

function requete(
  activite: string | undefined,
  { methode = "GET", adresse = "/admin", destination = "document" } = {},
) {
  const fin = Math.floor(Date.now() / 1000) + 3600;
  const session = base64({
    access_token: `${base64({ alg: "HS256", typ: "JWT" })}.${base64({ sub: "1", exp: fin, session_id: "s1" })}.c2ln`,
    refresh_token: "r",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: fin,
    user: { id: "1" },
  });
  const cookies = [`${COOKIE}=base64-${session}`];
  if (activite) cookies.push(`${COOKIE_ACTIVITE}=${activite}`);
  return new NextRequest(`http://localhost:3000${adresse}`, {
    method: methode,
    headers: { cookie: cookies.join("; "), "sec-fetch-dest": destination },
  });
}
const transmis = (reponse: Response) =>
  reponse.headers.get("x-middleware-request-cookie") ?? "";

describe("le portier", () => {
  it("laisse passer, et compte l'ouverture d'une page comme une activité", async () => {
    const reponse = await updateSession(requete(il_y_a(20)));
    expect(reponse.headers.get("location")).toBeNull();
    const nouveau = reponse.cookies.get(COOKIE_ACTIVITE);
    expect(lireActivite(nouveau?.value)).toMatchObject({ etat: "active", secondes: 1800 });
    expect(nouveau).toMatchObject({ httpOnly: true, sameSite: "lax" });
    expect(nouveau).not.toHaveProperty("maxAge");
  });

  it("après 30 minutes, ferme la session et le dit", async () => {
    const reponse = await updateSession(requete(il_y_a(31)));
    expect(reponse.headers.get("location")).toBe(
      "http://localhost:3000/connexion?message=inactivite&retour=%2Fadmin",
    );
    expect(reponse.cookies.get(COOKIE)?.value).toBe("");
    expect(reponse.cookies.get(COOKIE_ACTIVITE)?.value).toBe("");
    expect(appels.some((appel) => appel.includes("/logout"))).toBe(true);
  });

  it("ferme aussi si Supabase ne répond pas", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("fetch failed");
    });
    const reponse = await updateSession(requete(il_y_a(31)));
    expect(reponse.headers.get("location")).toContain("message=inactivite");
    expect(reponse.cookies.get(COOKIE)?.value).toBe("");
  });

  it.each([
    ["sans repère", undefined],
    ["avec un repère inventé", `${Date.now()}.s1.${"0".repeat(64)}`],
  ])("refuse une session %s", async (_cas, activite) => {
    const reponse = await updateSession(requete(activite));
    expect(reponse.headers.get("location")).toContain("message=session-expiree");
    expect(reponse.cookies.get(COOKIE)?.value).toBe("");
  });

  it("refuse le repère d'une autre session", async () => {
    const reponse = await updateSession(requete(il_y_a(1, "s2")));
    expect(reponse.headers.get("location")).toContain("message=session-expiree");
  });

  it("après 30 minutes, la page de connexion s'affiche au lieu de l'accueil", async () => {
    const reponse = await updateSession(requete(il_y_a(31), { adresse: "/connexion" }));
    expect(reponse.headers.get("location")).toBeNull();
    expect(transmis(reponse)).not.toContain(COOKIE);
    expect(reponse.cookies.get(COOKIE)?.value).toBe("");
  });

  it("l'écran a compté 30 minutes : la connexion s'affiche, même en cas de doute", async () => {
    const reponse = await updateSession(
      requete(il_y_a(1), { adresse: "/connexion?message=inactivite" }),
    );
    expect(reponse.headers.get("location")).toBeNull();
    expect(reponse.cookies.get(COOKIE)?.value).toBe("");
  });

  it("après 30 minutes, une action n'a plus la session", async () => {
    const reponse = await updateSession(requete(il_y_a(31), { methode: "POST", destination: "empty" }));
    expect(transmis(reponse)).not.toContain(COOKIE);
  });

  it("une page préparée en arrière-plan ou une action ne prolonge rien", async () => {
    for (const options of [{ destination: "empty" }, { methode: "POST", destination: "empty" }]) {
      const reponse = await updateSession(requete(il_y_a(20), options));
      expect(reponse.cookies.get(COOKIE_ACTIVITE)).toBeUndefined();
    }
  });
});

describe("la route de l'activité", () => {
  const demander = async (action: string, activite?: string, origine = "http://localhost:3000") => {
    magasin.get.mockImplementation((nom: string) =>
      nom === COOKIE_ACTIVITE && activite ? { value: activite } : undefined,
    );
    magasin.getAll.mockReturnValue([{ name: COOKIE, value: "x" }]);
    return POST(
      new Request("http://localhost:3000/api/connexion", {
        method: "POST",
        headers: { "Content-Type": "application/json", host: "localhost:3000", origin: origine },
        body: JSON.stringify({ action }),
      }),
    );
  };

  it("prolonge de 30 minutes, pour la même session", async () => {
    const reponse = await demander("activite", il_y_a(20));
    expect(await reponse.json()).toEqual({ etat: "active", secondes: 1800 });
    expect(lireActivite(magasin.set.mock.calls[0][1])).toMatchObject({ session: "s1", secondes: 1800 });
  });

  it("dit le temps restant sans prolonger", async () => {
    const { secondes } = await (await demander("lire", il_y_a(20))).json();
    expect(secondes).toBeGreaterThan(590);
    expect(secondes).toBeLessThanOrEqual(600);
    expect(magasin.set).not.toHaveBeenCalled();
  });

  it("ne rouvre pas une connexion finie", async () => {
    expect(await (await demander("activite", il_y_a(31))).json()).toEqual({ etat: "expiree" });
    expect(await (await demander("activite")).json()).toEqual({ etat: "expiree" });
    expect(magasin.set).not.toHaveBeenCalled();
  });

  it("refuse un autre site", async () => {
    expect((await demander("activite", il_y_a(1), "https://exemple.invalid")).status).toBe(403);
  });
});

describe("le suivi dans la page", () => {
  const active = (secondes: number) => ({ etat: "active" as const, secondes });
  const EXPIREE = { etat: "expiree" as const };
  function page() {
    const actions = {
      lire: vi.fn(async (): Promise<ReturnType<typeof active> | typeof EXPIREE> => active(60)),
      signaler: vi.fn(async (): Promise<ReturnType<typeof active> | typeof EXPIREE> => active(1800)),
    };
    const expirer = vi.fn();
    const annoncer = vi.fn();
    const suivi = creerSuiviConnexion({ actions, expirer, annoncer });
    suivi.demarrer();
    const avancer = async (secondes: number) => {
      vi.setSystemTime(Date.now() + secondes * 1000);
      suivi.surSeconde();
      await vi.advanceTimersByTimeAsync(0);
    };
    return { actions, expirer, annoncer, suivi, avancer };
  }
  beforeEach(() => vi.useFakeTimers());

  it("prévient une minute avant, puis déconnecte", async () => {
    const { suivi, actions, expirer, avancer } = page();
    await avancer(1739);
    expect(suivi.lireVue().avertir).toBe(false);
    await avancer(1);
    expect(suivi.lireVue()).toEqual({ avertir: true, restant: 60 });
    actions.lire.mockResolvedValue(EXPIREE);
    await avancer(60);
    expect(expirer).toHaveBeenCalledOnce();
    await avancer(10);
    expect(expirer).toHaveBeenCalledOnce();
  });

  it("n'avertit pas si un autre onglet a prolongé", async () => {
    const { suivi, actions, avancer } = page();
    actions.lire.mockResolvedValue(active(1200));
    await avancer(1740);
    expect(suivi.lireVue()).toEqual({ avertir: false, restant: 1200 });
  });

  it("signale une activité au plus une fois par minute", async () => {
    const { suivi, actions, annoncer, avancer } = page();
    await avancer(120);
    suivi.surActivite();
    suivi.surActivite();
    await avancer(30);
    suivi.surActivite();
    expect(actions.signaler).toHaveBeenCalledOnce();
    expect(annoncer).toHaveBeenCalledWith(1800);
    await avancer(31);
    suivi.surActivite();
    expect(actions.signaler).toHaveBeenCalledTimes(2);
  });

  it("pendant l'avertissement, seul le bouton prolonge", async () => {
    const { suivi, actions, avancer } = page();
    await avancer(1745);
    suivi.surActivite();
    expect(actions.signaler).not.toHaveBeenCalled();
    expect(await suivi.rester()).toBe(true);
    expect(suivi.lireVue()).toEqual({ avertir: false, restant: 1800 });
  });

  it("dit si « Rester connecté » n'a pas marché", async () => {
    const { suivi, actions, avancer } = page();
    await avancer(1745);
    actions.signaler.mockRejectedValue(new Error("réseau"));
    expect(await suivi.rester()).toBe(false);
    expect(suivi.lireVue().avertir).toBe(true);
  });

  it("au réveil de l'ordinateur, un clic ne sauve pas une connexion finie", async () => {
    const { suivi, actions, expirer } = page();
    actions.lire.mockResolvedValue(EXPIREE);
    vi.setSystemTime(Date.now() + 3600_000);
    suivi.surActivite();
    await vi.advanceTimersByTimeAsync(0);
    expect(actions.signaler).not.toHaveBeenCalled();
    expect(expirer).toHaveBeenCalledOnce();
  });

  it("sans réponse du serveur à la fin, quitte la page quand même", async () => {
    const { actions, expirer, avancer } = page();
    actions.lire.mockRejectedValue(new Error("réseau"));
    await avancer(1800);
    expect(expirer).toHaveBeenCalledOnce();
  });

  it("un serveur muet ne garde pas la page affichée", async () => {
    const { actions, expirer, avancer } = page();
    actions.lire.mockImplementation(() => new Promise(() => {}));
    await avancer(1800);
    await vi.advanceTimersByTimeAsync(11_000);
    expect(expirer).toHaveBeenCalledOnce();
  });

  it("suit l'activité d'un autre onglet", async () => {
    const { suivi, avancer } = page();
    await avancer(1750);
    suivi.surMessage(1800);
    expect(suivi.lireVue()).toEqual({ avertir: false, restant: 1800 });
  });
});
