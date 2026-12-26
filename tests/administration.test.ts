import { beforeEach, expect, it, vi } from "vitest";

import { generateMetadata } from "@/app/(application)/admin/page";
import { exigerAdministrateur } from "@/lib/donnees/session";

const { getUser, maybeSingle } = vi.hoisted(() => ({
  getUser: vi.fn(),
  maybeSingle: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/headers", () => ({
  cookies: async () => {
    vi.stubEnv("SECRET_CODES_ESPACE", "a".repeat(32));
    const { creerActivite } = await import("@/lib/comptes/activite");
    return {
      getAll: () => [{ name: "sb-abc-auth-token" }],
      get: () => ({ value: creerActivite("s1") }),
    };
  },
  headers: async () => new Headers(),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }),
  }),
}));

const connecter = (role: string) =>
  maybeSingle.mockResolvedValue({ data: { id: "1", nom: "Léa Moreau", role } });

beforeEach(() => {
  getUser.mockResolvedValue({ data: { user: { id: "1", user_metadata: {} } }, error: null });
});

it("laisse entrer l'administrateur", async () => {
  connecter("administrateur");
  expect(await exigerAdministrateur()).toMatchObject({ role: "administrateur" });
  expect(await generateMetadata()).toEqual({ title: "Administration" });
});

it("est introuvable pour un collaborateur, titre de l'onglet compris", async () => {
  connecter("collaborateur");
  await expect(exigerAdministrateur()).rejects.toMatchObject({
    digest: "NEXT_HTTP_ERROR_FALLBACK;404",
  });
  expect(await generateMetadata()).toEqual({ title: "Page introuvable" });
});
