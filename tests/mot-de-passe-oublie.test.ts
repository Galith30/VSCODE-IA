import {
  AuthApiError,
  AuthRetryableFetchError,
  AuthWeakPasswordError,
} from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  demanderNouveauLien,
  enregistrerMotDePasse,
} from "@/app/(acces)/actions";
import { MESSAGES_CONNEXION } from "@/app/(acces)/messages";
import { NOUVEAU_MOT_DE_PASSE } from "@/lib/adresses";
import { lireJeton } from "@/lib/comptes/lien";
import { updateSession } from "@/lib/supabase/proxy";

const simule = vi.hoisted(() => ({
  rpc: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  verifyOtp: vi.fn(),
  setSession: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
  fermerSession: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/donnees/comptes", () => ({
  creerCompte: vi.fn(),
  ouvrirSession: vi.fn(),
  fermerSession: simule.fermerSession,
}));
vi.mock("@/lib/supabase/sans-session", () => ({
  creerClientSansSession: () => ({ rpc: simule.rpc, auth: simule }),
}));

const JETON = "a1b2c3d4".repeat(7);
const SECRET = "Secret!2026";
const ACCES = "acces-du-lien";
const trace = vi.spyOn(console, "error").mockImplementation(() => {});

function formulaire(champs: Record<string, string>) {
  const donnees = new FormData();
  Object.entries(champs).forEach(([nom, valeur]) => donnees.set(nom, valeur));
  return donnees;
}
const demander = (email = "lea@example.invalid") =>
  demanderNouveauLien(formulaire({ email }));
const enregistrer = (champs: Record<string, string> = {}) =>
  enregistrerMotDePasse(
    formulaire({ jeton: JETON, motDePasse: SECRET, confirmation: SECRET, ...champs }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("SECRET_CODES_ESPACE", "a".repeat(32));
  simule.rpc.mockResolvedValue({ data: { autorisee: true }, error: null });
  simule.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
  const session = { access_token: ACCES };
  simule.verifyOtp.mockResolvedValue({ data: { session }, error: null });
  simule.setSession.mockResolvedValue({ data: { session }, error: null });
  simule.updateUser.mockResolvedValue({ data: {}, error: null });
  simule.signOut.mockResolvedValue({ error: null });
});

describe("demander un lien", () => {
  it("compte la demande sans donner l'adresse à la base, puis l'envoie", async () => {
    expect(await demander()).toEqual({ envoye: true });
    expect(simule.rpc).toHaveBeenCalledWith("compter_demande_lien", {
      adresse: expect.stringMatching(/^[0-9a-f]{64}$/),
    });
    expect(simule.resetPasswordForEmail).toHaveBeenCalledWith("lea@example.invalid");
  });

  it("compte ensemble les majuscules et les minuscules d'une adresse", async () => {
    await demander("Lea@Example.invalid");
    await demander(" lea@example.invalid ");
    await demander("autre@example.invalid");
    const [a, b, c] = simule.rpc.mock.calls.map(([, { adresse }]) => adresse);
    expect(a).toBe(b);
    expect(c).not.toBe(a);
  });

  // Les erreurs telles que la bibliothèque les rend vraiment : un refus de
  // Resend (500 à 504) y porte le même nom qu'une coupure du réseau.
  it.each([
    ["trop rapproché", new AuthApiError("x", 429, "over_email_send_rate_limit"), "over_email_send_rate_limit"],
    ["refusé par Resend", new AuthRetryableFetchError("Error sending to lea@example.invalid", 500), "500"],
    ["trop long", new AuthRetryableFetchError("x", 504), "504"],
    ["coupé en route", new AuthRetryableFetchError("x", 0), "0"],
  ])("même réponse, compte ou non, si l'envoi est %s ; l'erreur est notée", async (_cas, error, trace_) => {
    simule.resetPasswordForEmail.mockResolvedValue({ data: null, error });
    expect(await demander()).toEqual({ envoye: true });
    const notes = JSON.stringify(trace.mock.calls);
    expect(notes).toContain(trace_);
    expect(notes).not.toContain("example.invalid");
  });

  it.each([
    [3541, "60 minutes"],
    [61, "2 minutes"],
    [20, "1 minute"],
  ])("refuse la quatrième demande et donne l'attente : %i s", async (secondes, attente) => {
    simule.rpc.mockResolvedValue({ data: { autorisee: false, secondes }, error: null });
    expect(await demander()).toEqual({
      refus: { message: `Vous avez demandé trop de liens. Réessayez dans ${attente}.` },
    });
    expect(simule.resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it("n'envoie rien si la base ne peut pas compter", async () => {
    simule.rpc.mockResolvedValue({ data: null, error: { code: "PGRST202" } });
    expect(await demander()).toHaveProperty("refus.message");
    expect(simule.resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it("refuse une adresse mal écrite", async () => {
    expect(await demander("lea")).toHaveProperty("refus.erreurs.email");
    expect(simule.rpc).not.toHaveBeenCalled();
  });
});

describe("choisir un nouveau mot de passe", () => {
  it("consomme le lien, change le mot de passe et ferme toutes les sessions", async () => {
    expect(await enregistrer()).toEqual({
      destination: "/connexion?message=mot-de-passe-modifie",
    });
    expect(simule.verifyOtp).toHaveBeenCalledWith({ token_hash: JETON, type: "recovery" });
    expect(simule.updateUser).toHaveBeenCalledWith({ password: SECRET });
    expect(simule.signOut).toHaveBeenCalledWith({ scope: "global" });
    expect(simule.fermerSession).toHaveBeenCalledOnce();
  });

  it.each([
    ["différents", { confirmation: "Autre!2026" }, "confirmation"],
    ["trop simples", { motDePasse: "simple", confirmation: "simple" }, "motDePasse"],
  ])("ne consomme pas le lien si les mots de passe sont %s", async (_cas, champs, champ) => {
    expect(await enregistrer(champs)).toHaveProperty(`refus.erreurs.${champ}`);
    expect(simule.verifyOtp).not.toHaveBeenCalled();
  });

  it("réessaie une fois de fermer les sessions", async () => {
    simule.signOut.mockResolvedValueOnce({ error: new AuthRetryableFetchError("x", 503) });
    expect(await enregistrer()).toEqual({
      destination: "/connexion?message=mot-de-passe-modifie",
    });
    expect(simule.signOut).toHaveBeenCalledTimes(2);
  });

  it("le dit si les autres appareils sont peut-être encore connectés", async () => {
    simule.signOut.mockResolvedValue({ error: new AuthRetryableFetchError("x", 503) });
    expect(await enregistrer()).toEqual({
      destination: "/connexion?message=mot-de-passe-modifie-appareils",
    });
    expect(simule.signOut).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(trace.mock.calls)).toContain("503");
  });

  it("refuse un lien expiré ou déjà utilisé", async () => {
    simule.verifyOtp.mockResolvedValue({
      data: { session: null },
      error: new AuthApiError("x", 403, "otp_expired"),
    });
    expect(await enregistrer()).toEqual({ lienPerdu: "refuse" });
    expect(simule.updateUser).not.toHaveBeenCalled();
    expect(simule.fermerSession).not.toHaveBeenCalled();
  });

  it("refuse un jeton impossible sans appeler Supabase", async () => {
    expect(await enregistrer({ jeton: "<script>" })).toEqual({ lienPerdu: "refuse" });
    expect(simule.verifyOtp).not.toHaveBeenCalled();
  });

  it.each([
    ["réseau coupé", new AuthRetryableFetchError("x", 0)],
    ["trop d'essais", new AuthApiError("x", 429, "over_request_rate_limit")],
  ])("permet de réessayer avec le même lien : %s", async (_cas, error) => {
    simule.verifyOtp.mockResolvedValue({ data: { session: null }, error });
    expect(await enregistrer()).toHaveProperty("refus.message");
  });

  it("demande un nouveau lien si le changement échoue, sans noter de secret", async () => {
    simule.updateUser.mockResolvedValue({
      data: {},
      error: new AuthWeakPasswordError(SECRET, 422, []),
    });
    expect(await enregistrer()).toEqual({ lienPerdu: "interrompu" });
    expect(simule.signOut).toHaveBeenCalled();
    const traces = JSON.stringify(trace.mock.calls);
    expect(traces).not.toContain(SECRET);
    expect(traces).not.toContain(JETON);
  });

  describe("identique à l'ancien", () => {
    const IDENTIQUE = "Ce mot de passe est déjà le vôtre. Choisissez-en un autre.";
    const refuser = async () => {
      simule.updateUser.mockResolvedValueOnce({
        data: {},
        error: new AuthApiError("x", 422, "same_password"),
      });
      const reponse = await enregistrer();
      expect(reponse).toHaveProperty("refus.erreurs.motDePasse", IDENTIQUE);
      return (reponse as { reprise: string }).reprise;
    };

    it("le refuse, sans rien fermer ni montrer l'accès", async () => {
      const reprise = await refuser();
      expect(simule.signOut).not.toHaveBeenCalled();
      expect(simule.fermerSession).not.toHaveBeenCalled();
      expect(Buffer.from(reprise, "base64url").toString("latin1")).not.toContain(ACCES);
    });

    it("permet d'en choisir un autre sans nouveau lien", async () => {
      const reprise = await refuser();
      expect(await enregistrer({ reprise })).toHaveProperty("destination");
      expect(simule.verifyOtp).toHaveBeenCalledOnce();
      expect(simule.setSession).toHaveBeenCalledWith({
        access_token: ACCES,
        refresh_token: "aucun",
      });
      expect(simule.signOut).toHaveBeenCalledWith({ scope: "global" });
    });

    it("refuse une reprise modifiée, inventée ou d'un autre lien", async () => {
      const reprise = await refuser();
      const octets = Buffer.from(reprise, "base64url");
      octets[octets.length - 1] ^= 1;
      const essais: Record<string, string>[] = [
        { reprise: octets.toString("base64url") },
        { reprise: "invention" },
        { reprise, jeton: "b".repeat(56) },
      ];
      for (const champs of essais) {
        expect(await enregistrer(champs)).toEqual({ lienPerdu: "refuse" });
      }
      expect(simule.setSession).not.toHaveBeenCalled();
    });

    it("refuse une reprise après 10 minutes", async () => {
      const reprise = await refuser();
      const horloge = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 600_001);
      expect(await enregistrer({ reprise })).toEqual({ lienPerdu: "refuse" });
      horloge.mockRestore();
    });

    it("compte les 10 minutes depuis le premier essai, sans les prolonger", async () => {
      const depart = Date.now();
      const horloge = vi.spyOn(Date, "now").mockReturnValue(depart);
      const premiere = await refuser();
      horloge.mockReturnValue(depart + 9 * 60_000);
      simule.updateUser.mockResolvedValueOnce({
        data: {},
        error: new AuthApiError("x", 422, "same_password"),
      });
      const { reprise } = (await enregistrer({ reprise: premiere })) as { reprise: string };
      horloge.mockReturnValue(depart + 11 * 60_000);
      expect(await enregistrer({ reprise })).toEqual({ lienPerdu: "refuse" });
      horloge.mockRestore();
    });

    it("refuse la reprise quand Supabase a déjà fermé l'accès", async () => {
      const reprise = await refuser();
      simule.setSession.mockResolvedValue({
        data: { session: null },
        error: new AuthApiError("x", 403, "session_not_found"),
      });
      expect(await enregistrer({ reprise })).toEqual({ lienPerdu: "refuse" });
    });
  });
});

it.each(["/mot-de-passe-oublie", `/nouveau-mot-de-passe?jeton=${JETON}`])(
  "ouvre %s à un visiteur",
  async (adresse) => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://essai.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "cle-factice");
    const reponse = await updateSession(
      new NextRequest(`http://localhost:3000${adresse}`),
    );
    expect(reponse.headers.get("location")).toBeNull();
  },
);

it("le lien de l'e-mail mène à la page, avec un jeton qu'elle sait lire", () => {
  const modele = readFileSync("supabase/emails/mot-de-passe-oublie.html", "utf8");
  const lien = modele.match(/href="([^"]+)"/)?.[1] ?? "";
  const adresse = new URL(
    lien
      .replace("{{ .SiteURL }}", "http://localhost:3000")
      .replace("{{ .TokenHash }}", JETON),
  );
  expect(adresse.pathname).toBe(NOUVEAU_MOT_DE_PASSE);
  expect([...adresse.searchParams.keys()]).toEqual(["jeton"]);
  expect(lireJeton(adresse.searchParams.get("jeton"))).toBe(JETON);
});

it("la connexion dit si les autres appareils sont vraiment déconnectés", () => {
  expect(MESSAGES_CONNEXION["mot-de-passe-modifie"]).toBe(
    "Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe.",
  );
  expect(MESSAGES_CONNEXION["mot-de-passe-modifie-appareils"]).toContain(
    "vos autres appareils sont peut-être encore connectés",
  );
});
