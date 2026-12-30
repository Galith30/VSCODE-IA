// Ce que Google reçoit : les formes qu'il conseille pour chercher dans des documents.
// Changer celle d'un document oblige à tout préparer à nouveau.

export const texteEnvoye = (titre: string, passage: string) =>
  `title: ${titre} | text: ${passage}`;

export const rechercheEnvoyee = (recherche: string) =>
  `task: search result | query: ${recherche}`;
