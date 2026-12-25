import { beforeEach, describe, expect, it, vi } from "vitest";

type FetchResult = {
  data: { id: string; token: string } | null;
  error: { status: number } | null;
};

const { store, fetchMock, setItem } = vi.hoisted(() => {
  const values = new Map<string, string>();

  return {
    store: values,
    fetchMock:
      vi.fn<(path: string, init: { body: unknown }) => Promise<FetchResult>>(),
    setItem: vi.fn(async (key: string, value: string) => {
      values.set(key, value);
    }),
  };
});

vi.mock("@/lib/auth-client", () => ({ authClient: { $fetch: fetchMock } }));
vi.mock("expo-secure-store", () => ({
  canUseBiometricAuthentication: () => true,
  getItem: (key: string) => store.get(key) ?? null,
  getItemAsync: async (key: string) => store.get(key) ?? null,
  setItemAsync: setItem,
  deleteItemAsync: async (key: string) => {
    store.delete(key);
  },
}));

const {
  disableBiometricLogin,
  enableBiometricLogin,
  getBiometricEmail,
  removeStoredPassword,
  signInWithBiometrics,
} = await import("@/lib/biometric-login");

const ok = (data: FetchResult["data"] = null): FetchResult => ({
  data,
  error: null,
});
const fail = (status: number): FetchResult => ({
  data: null,
  error: { status },
});

const enable = async () => {
  fetchMock.mockResolvedValueOnce(ok({ id: "key-1", token: "device-token" }));

  return enableBiometricLogin("me@test.local", "Відбиток");
};

beforeEach(() => {
  store.clear();
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(ok());
  setItem.mockClear();
});

describe("Вхід за відбитком", () => {
  it("ховає за відбитком ключ пристрою, а не пароль", async () => {
    expect(await enable()).toBe(true);
    expect(getBiometricEmail()).toBe("me@test.local");

    expect(setItem).toHaveBeenCalledWith(
      "biometric-device-token",
      "device-token",
      expect.objectContaining({ requireAuthentication: true }),
    );
    // Відкрито лежать лише пошта й номер ключа
    expect(store.get("biometric-device-info")).not.toContain("device-token");
  });

  it("якщо відбиток не приклали, ключ відкликається", async () => {
    setItem.mockRejectedValueOnce(new Error("canceled"));

    expect(await enable()).toBe(false);
    expect(getBiometricEmail()).toBeNull();
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/device-login/revoke",
      expect.objectContaining({ body: { id: "key-1" } }),
    );
  });

  it("міняє ключ на сесію", async () => {
    await enable();

    expect(await signInWithBiometrics("Вхід")).toBe("ok");
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/device-login/sign-in",
      expect.objectContaining({ body: { token: "device-token" } }),
    );
  });

  it("недійсний ключ стирає, а збій мережі — ні", async () => {
    await enable();

    fetchMock.mockResolvedValueOnce(fail(500));
    expect(await signInWithBiometrics("Вхід")).toBe("network");
    expect(getBiometricEmail()).toBe("me@test.local");

    fetchMock.mockResolvedValueOnce(fail(401));
    expect(await signInWithBiometrics("Вхід")).toBe("revoked");
    expect(getBiometricEmail()).toBeNull();
    expect(store.size).toBe(0);
  });

  it("вимкнення стирає ключ на телефоні й на сервері", async () => {
    await enable();
    await disableBiometricLogin();

    expect(store.size).toBe(0);
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/device-login/revoke",
      expect.objectContaining({ body: { id: "key-1" } }),
    );
  });

  it("стирає пароль, збережений старою версією", async () => {
    store.set("biometric-login", '{"password":"secret"}');
    store.set("biometric-login-email", "me@test.local");

    await removeStoredPassword();

    expect(store.size).toBe(0);
  });
});
