import {
  AuthApiError,
  AuthRetryableFetchError,
  AuthSessionMissingError,
} from "@supabase/supabase-js";
import { beforeEach, expect, it, vi } from "vitest";

import { fermerSession } from "@/lib/donnees/comptes";

const { signOut, effacer } = vi.hoisted(() => ({
  signOut: vi.fn(),
  effacer: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => [{ name: "sb-essai-auth-token", value: "x" }],
    delete: effacer,
  }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getSession: async () => ({
        data: { session: { access_token: "jeton" } },
        error: null,
      }),
      admin: { signOut },
    },
  }),
}));

beforeEach(() => vi.clearAllMocks());

it.each([
  ["la session est fermée maintenant", null],
  ["elle était déjà fermée ailleurs", new AuthSessionMissingError()],
  ["le compte est supprimé", new AuthApiError("x", 403, "user_not_found")],
])("déconnecte si %s", async (_cas, error) => {
  signOut.mockResolvedValue({ error });
  expect(await fermerSession()).toBe(true);
  expect(signOut).toHaveBeenCalledWith("jeton", "local");
  expect(effacer).toHaveBeenCalledWith("sb-essai-auth-token");
});

it("reste connecté si Supabase ne répond pas", async () => {
  signOut.mockResolvedValue({ error: new AuthRetryableFetchError("x", 0) });
  expect(await fermerSession()).toBe(false);
  expect(effacer).not.toHaveBeenCalled();
});
