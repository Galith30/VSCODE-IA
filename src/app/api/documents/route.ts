import {
  MESSAGE_FICHIER_VIDE,
  MESSAGE_FORMAT,
  commenceCommeUnPdf,
  controlerFichier,
  decoderTexte,
  type FormatFichier,
} from "@/lib/documents/fichiers";
import {
  MESSAGE_CATEGORIE,
  validerDocument,
  type ReponseAjout,
} from "@/lib/documents/saisie";
import { ajouterDocument } from "@/lib/donnees/documents";
import { lireProfil } from "@/lib/donnees/session";
import { vientDeNosPages } from "@/lib/origine";

// Une route, et non une action serveur : Next.js limite une action à 1 Mo, et un
// texte de 500 000 caractères peut dépasser. Le fichier passe aussi par ici, tant
// que l'application n'est pas sur Vercel, qui limite un envoi à 4,5 Mo (AD-6).

type Corps = { saisie: object; fichier: File | null };

const estUnObjet = (valeur: unknown): valeur is object =>
  typeof valeur === "object" && valeur !== null;

/** Un texte collé arrive en JSON ; un fichier, dans un formulaire avec sa saisie. */
async function lireCorps(request: Request): Promise<Corps | null> {
  if (vientDeNosPages(request)) {
    const saisie: unknown = await request.json();
    return estUnObjet(saisie) ? { saisie, fichier: null } : null;
  }
  const formulaire = await request.formData();
  const fichier = formulaire.get("fichier");
  const saisie: unknown = JSON.parse(String(formulaire.get("saisie")));
  return estUnObjet(saisie) && fichier instanceof File ? { saisie, fichier } : null;
}

async function lireOctets(
  fichier: File,
): Promise<{ format: FormatFichier; octets: ArrayBuffer } | { erreur: string }> {
  const { format, erreur } = controlerFichier(fichier);
  if (!format) return { erreur };
  const octets = await fichier.arrayBuffer();
  const lus = new Uint8Array(octets);
  if (format === "pdf") {
    if (!commenceCommeUnPdf(lus)) return { erreur: MESSAGE_FORMAT };
  } else {
    const texte = decoderTexte(lus);
    if (texte === null) return { erreur: MESSAGE_FORMAT };
    if (!/\S/.test(texte)) return { erreur: MESSAGE_FICHIER_VIDE };
  }
  return { format, octets };
}

/** La route peut être appelée sans passer par l'écran : tout est revérifié. */
async function ajouter({ saisie, fichier }: Corps, auteur: string): Promise<ReponseAjout> {
  const lue = validerDocument(saisie);
  if (!lue.ok) return { etat: "refuse", erreurs: lue.erreurs };
  const recu = fichier && (await lireOctets(fichier));
  if (recu && "erreur" in recu) {
    return { etat: "refuse", erreurs: { fichier: recu.erreur } };
  }

  const resultat = await ajouterDocument(
    lue.donnees,
    recu && { ...recu, auteur },
  );
  if (resultat === "ERREUR_INTERNE") return { etat: "panne" };
  if (resultat === "CATEGORIE_REFUSEE") {
    return { etat: "refuse", erreurs: { categorie: MESSAGE_CATEGORIE } };
  }
  return { etat: "ajoute", id: resultat.id };
}

export async function POST(request: Request) {
  if (
    !vientDeNosPages(request) &&
    !vientDeNosPages(request, "multipart/form-data")
  ) {
    return new Response(null, { status: 403 });
  }
  const repondre = (reponse: ReponseAjout) =>
    Response.json(reponse, { headers: { "Cache-Control": "private, no-store" } });

  // La session d'abord : un visiteur ne fait pas lire 20 Mo au serveur.
  const connexion = await lireProfil();
  if (connexion.etat === "panne") return repondre({ etat: "panne" });
  if (connexion.etat !== "connecte") return repondre({ etat: "session_expiree" });

  const corps = await lireCorps(request).catch(() => null);
  if (!corps) return new Response(null, { status: 400 });
  return repondre(await ajouter(corps, connexion.profil.id));
}
