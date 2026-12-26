import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  ACCUEIL,
  CONNEXION,
  ENTETE_ADRESSE,
  INSCRIPTION,
  MOT_DE_PASSE_OUBLIE,
  NOUVEAU_MOT_DE_PASSE,
  adresseConnexion,
} from "@/lib/adresses";

import { getSupabaseEnv } from "./env";
import { estUnePanne, nomsCookiesDeSession } from "./session";

/**
 * Le portier : prolonge la session et oriente les visiteurs. Il n'est pas la
 * seule protection : chaque page et chaque action revérifie la session.
 */
export async function updateSession(request: NextRequest) {
  const { url, publishableKey } = getSupabaseEnv();
  const { pathname, search } = request.nextUrl;
  const adresse = pathname + search;

  const entetesDeDepart = new Headers(request.headers);

  const continuer = (depart = request.headers) => {
    const entetes = new Headers(depart);
    entetes.set(ENTETE_ADRESSE, adresse);
    return NextResponse.next({ request: { headers: entetes } });
  };

  // Relevé avant tout appel : Supabase peut effacer ces cookies en route.
  const cookiesDeSession = nomsCookiesDeSession(request.cookies.getAll());
  // Next.js charge des pages en arrière-plan, avant même le clic. Si une telle
  // demande effaçait une session fermée, la vraie visite qui suit n'aurait plus
  // de cookie, et le message « session expirée » ne s'afficherait pas.
  const enArrierePlan = request.headers.get("sec-fetch-dest") === "empty";
  let supabaseResponse = continuer();

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        supabaseResponse = continuer();

        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });

        Object.entries(headers).forEach(([name, value]) => {
          supabaseResponse.headers.set(name, value);
        });
      },
    },
  });

  const sessionEffacee = () =>
    nomsCookiesDeSession(
      request.cookies.getAll().filter(({ value }) => value !== ""),
    ).length === 0;

  /**
   * Si Supabase est trop sollicité, sa bibliothèque efface quand même la
   * session. On garde alors les cookies d'origine : l'utilisateur n'est pas
   * déconnecté par une panne.
   */
  const repondreMalgreLaPanne = () =>
    sessionEffacee() ? continuer(entetesDeDepart) : supabaseResponse;

  const rediriger = (destination: string) => {
    const reponse = NextResponse.redirect(new URL(destination, request.url));
    if (!enArrierePlan || !sessionEffacee()) {
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        reponse.cookies.set(cookie);
      });
    }
    reponse.headers.set("Cache-Control", "private, no-store");
    return reponse;
  };

  // Les actions vérifient elles-mêmes la session et répondent à l'écran.
  if (request.method !== "GET" && request.method !== "HEAD") {
    const { error } = await supabase.auth.getClaims();
    return error && estUnePanne(error)
      ? repondreMalgreLaPanne()
      : supabaseResponse;
  }

  // Ouvertes à tous, connectés ou non : le lien reçu par e-mail doit marcher
  // partout, et la page ne le consomme qu'au clic sur « Enregistrer ».
  if (pathname === MOT_DE_PASSE_OUBLIE || pathname === NOUVEAU_MOT_DE_PASSE) {
    return supabaseResponse;
  }

  if (pathname === CONNEXION || pathname === INSCRIPTION) {
    if (cookiesDeSession.length === 0) return supabaseResponse;

    // On demande à Supabase, et pas seulement au jeton : une session fermée
    // ferait sinon tourner en rond entre l'accueil et la connexion.
    const { data, error } = await supabase.auth.getUser();
    if (data.user) return rediriger(ACCUEIL);
    if (error && estUnePanne(error)) return repondreMalgreLaPanne();
    if (error && enArrierePlan) return continuer(entetesDeDepart);
    if (error) {
      cookiesDeSession.forEach((nom) => supabaseResponse.cookies.delete(nom));
    }
    return supabaseResponse;
  }

  const { data, error } = await supabase.auth.getClaims();
  // En cas de panne, la page affiche elle-même l'erreur et « Réessayer ».
  if (error && estUnePanne(error)) return repondreMalgreLaPanne();
  if (data) return supabaseResponse;

  return rediriger(
    adresseConnexion({
      message: cookiesDeSession.length > 0 ? "session-expiree" : undefined,
      retour: adresse,
    }),
  );
}
