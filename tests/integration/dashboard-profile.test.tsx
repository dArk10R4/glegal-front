vi.mock("@/lib/i18n/use-dictionary", () => ({
  useDictionary: vi.fn(() => ({
    t: (key: string) => key,
    dict: {},
    isLoading: false,
  })),
}));
vi.mock("@/lib/i18n/use-locale", () => ({
  useLocale: vi.fn(() => ({ locale: "en", setLocale: vi.fn() })),
}));
vi.mock("@/stores/auth-store", () => {
  const mockSetUser = vi.fn();
  const store = vi.fn();
  (store as unknown as Record<string, unknown>)._mockSetUser = mockSetUser;
  return { useAuthStore: store };
});
vi.mock("@/lib/api/users", () => ({
  usersApi: {
    updateMe: vi.fn(),
    changePassword: vi.fn(),
  },
}));

import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { usersApi } from "@/lib/api/users";
import ProfilePage from "@/app/(dashboard)/dashboard/profile/page";
import { renderWithProviders } from "@/test/helpers";

const mockUser = {
  id: "u1",
  name: "John Doe",
  email: "john@example.com",
  phone: "+994501234567",
  role: "CLIENT",
  languagePreference: "AZ",
};
const mockSetUser = vi.fn();

beforeEach(() => {
  vi.mocked(useAuthStore).mockImplementation(((selector?: unknown) => {
    const state = { user: mockUser, setUser: mockSetUser };
    if (typeof selector === "function") {
      return (selector as (s: typeof state) => unknown)(state);
    }
    return state;
  }) as typeof useAuthStore);
  vi.mocked(usersApi.updateMe).mockReset();
  vi.mocked(usersApi.changePassword).mockReset();
  mockSetUser.mockClear();
});

describe("ProfilePage", () => {
  it("renders profile form pre-filled with user data", async () => {
    renderWithProviders(<ProfilePage />);

    expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
    expect(screen.getByDisplayValue("john@example.com")).toBeInTheDocument();
    expect(screen.getByDisplayValue("+994501234567")).toBeInTheDocument();
  });

  it("email field is disabled", () => {
    renderWithProviders(<ProfilePage />);
    const emailInput = screen.getByDisplayValue("john@example.com");
    expect(emailInput).toBeDisabled();
  });

  it("profile submit calls usersApi.updateMe", async () => {
    vi.mocked(usersApi.updateMe).mockResolvedValue({
      data: { ...mockUser, name: "Jane Doe" },
    } as never);
    const user = userEvent.setup();
    renderWithProviders(<ProfilePage />);

    const nameInput = screen.getByDisplayValue("John Doe");
    await user.clear(nameInput);
    await user.type(nameInput, "Jane Doe");

    const saveButtons = screen.getAllByRole("button", { name: "common.save" });
    await user.click(saveButtons[0]);

    await waitFor(() => {
      expect(usersApi.updateMe).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Jane Doe" }),
      );
    });
  });

  it("updates auth store user on profile save success", async () => {
    const updatedUser = { ...mockUser, name: "Jane Doe" };
    vi.mocked(usersApi.updateMe).mockResolvedValue({
      data: updatedUser,
    } as never);
    const user = userEvent.setup();
    renderWithProviders(<ProfilePage />);

    const nameInput = screen.getByDisplayValue("John Doe");
    await user.clear(nameInput);
    await user.type(nameInput, "Jane Doe");

    const saveButtons = screen.getAllByRole("button", { name: "common.save" });
    await user.click(saveButtons[0]);

    await waitFor(() => {
      expect(mockSetUser).toHaveBeenCalledWith(updatedUser);
    });
  });

  it("password submit calls usersApi.changePassword", async () => {
    vi.mocked(usersApi.changePassword).mockResolvedValue({} as never);
    const user = userEvent.setup();
    renderWithProviders(<ProfilePage />);

    const passwordInputs = screen.getAllByDisplayValue("");
    const currentPwd = passwordInputs.find((el) => el.getAttribute("type") === "password");
    if (currentPwd) {
      await user.type(currentPwd, "oldpass123");
    }

    const newPwdLabel = screen.getByText("auth.newPassword");
    const newPwdContainer = newPwdLabel.closest(".space-y-2");
    const newPwdInput = newPwdContainer?.querySelector("input");
    if (newPwdInput) {
      await user.type(newPwdInput, "newpass123");
    }

    const confirmLabel = screen.getByText("auth.confirmPassword");
    const confirmContainer = confirmLabel.closest(".space-y-2");
    const confirmInput = confirmContainer?.querySelector("input");
    if (confirmInput) {
      await user.type(confirmInput, "newpass123");
    }

    const resetButtons = screen.getAllByRole("button", { name: "auth.resetPassword" });
    await user.click(resetButtons[0]);

    await waitFor(() => {
      expect(usersApi.changePassword).toHaveBeenCalledWith("oldpass123", "newpass123");
    });
  });

  it("shows success toast on profile save", async () => {
    vi.mocked(usersApi.updateMe).mockResolvedValue({
      data: mockUser,
    } as never);
    const user = userEvent.setup();
    renderWithProviders(<ProfilePage />);

    const saveButtons = screen.getAllByRole("button", { name: "common.save" });
    await user.click(saveButtons[0]);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalled();
    });
  });

  it("shows error toast on profile save failure", async () => {
    vi.mocked(usersApi.updateMe).mockRejectedValue(new Error("Server error"));
    const user = userEvent.setup();
    renderWithProviders(<ProfilePage />);

    const saveButtons = screen.getAllByRole("button", { name: "common.save" });
    await user.click(saveButtons[0]);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });
  });
});
