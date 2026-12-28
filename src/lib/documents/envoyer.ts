import type { FichierLu } from "./lire-fichier";
import type { ReponseEnvoi, SaisieModification } from "./saisie";

/** Le serveur a répondu, mais n'a rien enregistré. */
export class EnvoiRefuse extends Error {}

/**
 * Envoie un document au serveur : un nouveau, ou celui de `id` s'il est donné.
 * `surProgres` reçoit un nombre de 0 à 100. Une autre erreur qu'`EnvoiRefuse` veut
 * dire que la réponse s'est perdue.
 */
export async function envoyerDocument(
  saisie: SaisieModification,
  fichier: FichierLu | null,
  surProgres: (pourcentage: number) => void,
  id?: string,
): Promise<ReponseEnvoi> {
  const [method, adresse] = id
    ? ["PUT", `/api/documents/${id}`]
    : ["POST", "/api/documents"];
  if (!fichier) {
    const reponse = await fetch(adresse, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(saisie),
    });
    if (!reponse.ok) throw new EnvoiRefuse();
    return reponse.json();
  }

  const corps = new FormData();
  corps.append("saisie", JSON.stringify(saisie));
  corps.append("fichier", fichier.contenu, `fichier.${fichier.format}`);
  // « fetch » ne dit pas où en est un envoi : seul XMLHttpRequest le fait.
  return new Promise((finir, echouer) => {
    const envoi = new XMLHttpRequest();
    envoi.open(method, adresse);
    envoi.responseType = "json";
    envoi.upload.onprogress = ({ loaded, total }) =>
      surProgres(total ? Math.floor((loaded / total) * 100) : 0);
    envoi.onload = () =>
      envoi.status === 200 && envoi.response
        ? finir(envoi.response)
        : echouer(new EnvoiRefuse());
    envoi.onerror = () => echouer(new Error("Réseau"));
    envoi.send(corps);
  });
}
