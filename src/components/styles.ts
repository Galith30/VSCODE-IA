/** Apparence des boutons, partagée par les boutons et les liens (DESIGN.md). */
const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3.5 text-body font-medium md:min-h-10";

export const boutonPrincipal = `${base} bg-primary text-on-primary hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-muted`;

export const boutonSecondaire = `${base} border border-border-strong bg-surface text-text hover:bg-background disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-muted`;

/** « Supprimer », avant la confirmation. */
export const boutonSupprimer = `${base} border border-border-strong bg-surface text-danger hover:bg-danger-soft`;

/** Seulement dans la fenêtre qui confirme une suppression. */
export const boutonDanger = `${base} bg-danger text-on-primary hover:opacity-90`;

/** Un lien au milieu d'un texte, avec une zone assez haute pour le doigt. */
export const lien =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-2 hover:text-primary-hover md:min-h-6";

/** Action légère, sans fond : « Code oublié ? ». */
export const boutonDiscret = `${base} text-primary hover:bg-ai-soft`;
