"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ACCUEIL, ADMINISTRATION, ASSISTANT, BIBLIOTHEQUE } from "@/lib/adresses";

import { BoutonDeconnexion } from "./bouton-deconnexion";
import { LienCookies } from "./cookies";
import { Coffre, EchecVerrouillage, EtatEspace } from "./espace/coffre";
import { FenetresEspace } from "./espace/fenetres-espace";
import {
  IconeAccueil,
  IconeBibliotheque,
  IconeConstellation,
  IconeFermer,
  IconeMenu,
  IconeUtilisateurs,
} from "./icones";
import { Logo } from "./logo";
import { FournisseurMessage } from "./message-flottant";

/** Seulement les pages déjà construites. */
const LIENS = [
  { href: ACCUEIL, libelle: "Tableau de bord", Icone: IconeAccueil },
  { href: BIBLIOTHEQUE, libelle: "Bibliothèque", Icone: IconeBibliotheque },
  { href: ASSISTANT, libelle: "Assistant IA", Icone: IconeConstellation },
];

const boutonIcone =
  "grid size-11 place-items-center rounded-md text-text-muted hover:bg-background hover:text-text lg:hidden";

type Props = {
  identite: ReactNode;
  /** Le lien « Administration », préparé par le serveur selon le rôle. */
  administration: ReactNode;
  children: ReactNode;
};

/**
 * Le menu et le contenu. Dès 1024 px, le menu est une colonne fixe ; en
 * dessous, c'est un volet ouvert par le bouton ☰.
 */
export function CadreApplication({
  identite,
  administration,
  children,
}: Props) {
  const [ouvert, setOuvert] = useState(false);
  const boutonOuvrir = useRef<HTMLButtonElement>(null);
  const boutonFermer = useRef<HTMLButtonElement>(null);
  const etaitOuvert = useRef(false);

  useEffect(() => {
    if (ouvert) boutonFermer.current?.focus();
    else if (etaitOuvert.current) boutonOuvrir.current?.focus();
    etaitOuvert.current = ouvert;
  }, [ouvert]);

  useEffect(() => {
    if (!ouvert) return;
    const surTouche = (evenement: KeyboardEvent) => {
      if (evenement.key === "Escape") setOuvert(false);
    };
    // Sur un écran élargi, le volet redevient la colonne fixe.
    const ordinateur = window.matchMedia("(min-width: 64rem)");
    const surLargeur = () => ordinateur.matches && setOuvert(false);

    // Sur téléphone, le bouton Retour change de page sans passer par un lien.
    const surNavigation = () => setOuvert(false);

    document.addEventListener("keydown", surTouche);
    window.addEventListener("popstate", surNavigation);
    ordinateur.addEventListener("change", surLargeur);
    return () => {
      document.removeEventListener("keydown", surTouche);
      window.removeEventListener("popstate", surNavigation);
      ordinateur.removeEventListener("change", surLargeur);
    };
  }, [ouvert]);

  // Le navigateur peut garder une page en mémoire pour le bouton Retour :
  // on la recharge, pour ne jamais montrer une page après la déconnexion.
  useEffect(() => {
    const surRetour = (evenement: PageTransitionEvent) => {
      if (evenement.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", surRetour);
    return () => window.removeEventListener("pageshow", surRetour);
  }, []);

  return (
    <div className="min-h-dvh lg:pl-[250px]">
      <a
        href="#contenu"
        inert={ouvert}
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-md bg-primary px-3.5 py-2.5 font-medium text-on-primary focus:translate-y-0"
      >
        Aller au contenu
      </a>

      <header
        inert={ouvert}
        className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-surface pr-2 pl-4 lg:hidden"
      >
        <Link href={ACCUEIL} className="rounded-md py-1.5">
          <Logo />
        </Link>
        <div className="flex items-center gap-1">
          <EtatEspace />
          <button
            ref={boutonOuvrir}
            type="button"
            aria-expanded={ouvert}
            aria-controls="menu"
            onClick={() => setOuvert(true)}
            className={boutonIcone}
          >
            <IconeMenu className="size-6" />
            <span className="sr-only">Ouvrir le menu</span>
          </button>
        </div>
      </header>

      {/* Sur téléphone et tablette, le coffre est caché dans le menu fermé. */}
      <div inert={ouvert} className="px-4 pt-3 empty:hidden lg:hidden">
        <EchecVerrouillage />
      </div>

      {ouvert && (
        <div
          aria-hidden="true"
          data-voile=""
          onClick={() => setOuvert(false)}
          className="fixed inset-0 z-20 bg-veil lg:hidden"
        />
      )}

      <div
        id="menu"
        role={ouvert ? "dialog" : undefined}
        aria-modal={ouvert || undefined}
        aria-label={ouvert ? "Menu" : undefined}
        className={`fixed inset-y-0 right-0 z-30 flex w-[280px] flex-col gap-4 overflow-y-auto bg-surface px-3 py-4 duration-200 lg:visible lg:right-auto lg:left-0 lg:w-[250px] lg:translate-x-0 lg:border-r lg:border-border lg:shadow-none lg:transition-none ${
          // À l'ouverture, le volet est visible tout de suite, pour recevoir le focus.
          ouvert
            ? "shadow-float transition-[translate]"
            : "invisible translate-x-full transition-[translate,visibility]"
        }`}
      >
        <div className="flex items-center justify-between">
          <Link
            href={ACCUEIL}
            onClick={() => setOuvert(false)}
            className="rounded-md px-2 py-1.5"
          >
            <Logo />
          </Link>
          <button
            ref={boutonFermer}
            type="button"
            onClick={() => setOuvert(false)}
            className={boutonIcone}
          >
            <IconeFermer className="size-6" />
            <span className="sr-only">Fermer le menu</span>
          </button>
        </div>

        <nav aria-label="Menu principal">
          <ul
            className="grid gap-0.5"
            onClick={(evenement) => {
              if ((evenement.target as Element).closest("a")) setOuvert(false);
            }}
          >
            {LIENS.map((lien) => (
              <LienMenu key={lien.href} {...lien} />
            ))}
            {administration}
          </ul>
        </nav>

        <div className="mt-auto grid gap-3 border-t border-border px-2 pt-3">
          <Coffre fermerMenu={() => setOuvert(false)} />
          {identite}
          <BoutonDeconnexion />
          <LienCookies />
        </div>
      </div>

      <main
        id="contenu"
        tabIndex={-1}
        inert={ouvert}
        className="max-w-[1100px] px-4 py-5 outline-none md:px-6 md:py-7 lg:px-8"
      >
        <FournisseurMessage>{children}</FournisseurMessage>
      </main>

      <FenetresEspace />
    </div>
  );
}

type LienProps = (typeof LIENS)[number];

export function LienAdministration() {
  return (
    <LienMenu
      href={ADMINISTRATION}
      libelle="Administration"
      Icone={IconeUtilisateurs}
    />
  );
}

function LienMenu(props: LienProps) {
  return (
    <li>
      <Suspense fallback={<Lien {...props} />}>
        <LienSitue {...props} />
      </Suspense>
    </li>
  );
}

/** L'espace personnel et la page d'un document font partie de la bibliothèque. */
function estDansLaRubrique(adresse: string, rubrique: string): boolean {
  if (rubrique === ACCUEIL) return adresse === ACCUEIL;
  return (
    adresse === rubrique ||
    adresse.startsWith(`${rubrique}/`) ||
    (rubrique === BIBLIOTHEQUE && adresse.startsWith("/documents/"))
  );
}

function LienSitue(props: LienProps) {
  return <Lien {...props} actif={estDansLaRubrique(usePathname(), props.href)} />;
}

function Lien({
  href,
  libelle,
  Icone,
  actif = false,
}: LienProps & { actif?: boolean }) {
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className="flex min-h-11 items-center gap-2.5 rounded-md px-2.5 text-label text-text-muted hover:bg-background hover:text-text aria-[current=page]:bg-ai-soft aria-[current=page]:font-semibold aria-[current=page]:text-primary lg:min-h-10"
    >
      <Icone />
      {libelle}
    </Link>
  );
}
