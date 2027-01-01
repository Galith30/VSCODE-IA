import type { ReactNode } from "react";

type Props = { className?: string };

function Icone({
  className = "size-[18px]",
  children,
}: Props & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export const IconeConstellation = (props: Props) => (
  <Icone {...props}>
    <circle cx="12" cy="12" r="3" />
    <circle cx="5" cy="6" r="1.6" />
    <circle cx="19" cy="6" r="1.6" />
    <circle cx="12" cy="20" r="1.6" />
    <path d="M6.4 7l3.2 3M17.6 7l-3.2 3M12 15v3.4" />
  </Icone>
);
export const IconeAccueil = (props: Props) => (
  <Icone {...props}>
    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
  </Icone>
);
export const IconeMenu = (props: Props) => (
  <Icone {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icone>
);
export const IconeFermer = (props: Props) => (
  <Icone {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icone>
);
export const IconeAlerte = (props: Props) => (
  <Icone {...props}>
    <path d="M12 3 2 20h20z" />
    <path d="M12 10v4M12 17.5v.01" />
  </Icone>
);
export const IconeInfo = (props: Props) => (
  <Icone {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8v.01" />
  </Icone>
);
export const IconeCoche = (props: Props) => (
  <Icone {...props}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icone>
);
export const IconeDeconnexion = (props: Props) => (
  <Icone {...props}>
    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" />
  </Icone>
);
export const IconeReessayer = (props: Props) => (
  <Icone {...props}>
    <path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5" />
    <path d="M20 3.5v5h-5" />
  </Icone>
);
export const IconeCadenas = (props: Props) => (
  <Icone {...props}>
    <rect x="4" y="10" width="16" height="11" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </Icone>
);
export const IconeCadenasOuvert = (props: Props) => (
  <Icone {...props}>
    <rect x="4" y="10" width="16" height="11" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 7.7-1.5" />
  </Icone>
);
export const IconeBibliotheque = (props: Props) => (
  <Icone {...props}>
    <path d="M5 4h4v16H5zM9 4h4v16H9zM13.5 5.5l3.8-1 3.7 14.5-3.8 1z" />
  </Icone>
);
export const IconeGlobe = (props: Props) => (
  <Icone {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
  </Icone>
);
export const IconePlus = (props: Props) => (
  <Icone {...props}>
    <path d="M12 5v14M5 12h14" />
  </Icone>
);
export const IconeDocument = (props: Props) => (
  <Icone {...props}>
    <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />
  </Icone>
);
export const IconeModifier = (props: Props) => (
  <Icone {...props}>
    <path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />
  </Icone>
);
export const IconeSupprimer = (props: Props) => (
  <Icone {...props}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
  </Icone>
);
export const IconeTelecharger = (props: Props) => (
  <Icone {...props}>
    <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4 20h16" />
  </Icone>
);
export const IconeLoupe = (props: Props) => (
  <Icone {...props}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
  </Icone>
);
export const IconeCategorie = (props: Props) => (
  <Icone {...props}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </Icone>
);
export const IconeFiltre = (props: Props) => (
  <Icone {...props}>
    <path d="M4 6h16M7 12h10M10 18h4" />
  </Icone>
);
export const IconeEnvoyer = (props: Props) => (
  <Icone {...props}>
    <path d="M4 12 20 4l-5 16-4-6.5zM11 13.5 20 4" />
  </Icone>
);
export const IconeCopier = (props: Props) => (
  <Icone {...props}>
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </Icone>
);
export const IconeUtilisateurs = (props: Props) => (
  <Icone {...props}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6" />
  </Icone>
);
export const IconeRoue = ({ className = "size-[18px]" }: Props) => (
  <Icone className={`animate-spin ${className}`}>
    <path d="M12 3a9 9 0 1 0 9 9" />
  </Icone>
);
