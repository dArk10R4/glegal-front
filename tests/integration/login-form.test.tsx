vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));
vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string; [key: string]: unknown }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));
vi.mock("@/lib/i18n/use-dictionary", () => ({
  useDictionary: vi.fn(() => ({
    t: (key: string) => key,
    dict: {},
    isLoading: false,
  })),
}));
vi.mock("@/stores/auth-store", () => {
  const store = vi.fn();
  store.getState = vi.fn(() => ({ user: { role: "CLIENT" } }));
  return { useAuthStore: store };
});
vi.mock("@/lib/api/auth", () => ({
  authApi: { getAsanUrl: vi.fn() },
}));

import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { LoginForm } from "@/app/(auth)/login/login-form";
import { renderWithProviders } from "@/test/helpers";

const mockPush = vi.fn();
const mockLogin = vi.fn();

beforeEach(() => {
  mockPush.mockClear();
  mockLogin.mockClear();
  vi.mocked(useRouter).mockReturnValue({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  } as ReturnType<typeof useRouter>);
  vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams());
  vi.mocked(useAuthStore).mockImplementation((selector: unknown) => {
    const state = { login: mockLogin };
    return typeof selector === "function" ? (selector as (s: typeof state) => unknown)(state) : state;
  });
  (useAuthStore as unknown as { getState: () => unknown }).getState = () => ({
    user: { role: "CLIENT" },
  });
});

describe("LoginForm", () => {
  it("renders email and password fields", () => {
    renderWithProviders(<LoginForm />);
    expect(screen.getByLabelText("auth.email")).toBeInTheDocument();
    expect(screen.getByLabelText("auth.password")).toBeInTheDocument();
  });

  it("shows validation errors on empty submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "auth.loginButton" }));

    await waitFor(() => {
      expect(screen.getByText(/e-poçt/i)).toBeInTheDocument();
    });
  });

  it("calls login with correct credentials on valid submit", async () => {
    mockLogin.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText("auth.email"), "test@example.com");
    await user.type(screen.getByLabelText("auth.password"), "password123");
    await user.click(screen.getByRole("button", { name: "auth.loginButton" }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith("test@example.com", "password123");
    });
  });

  it("redirects to /dashboard for CLIENT role", async () => {
    mockLogin.mockResolvedValue(undefined);
    (useAuthStore as unknown as { getState: () => unknown }).getState = () => ({
      user: { role: "CLIENT" },
    });
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText("auth.email"), "test@example.com");
    await user.type(screen.getByLabelText("auth.password"), "password123");
    await user.click(screen.getByRole("button", { name: "auth.loginButton" }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("redirects to /lawyer for LAWYER role", async () => {
    mockLogin.mockResolvedValue(undefined);
    (useAuthStore as unknown as { getState: () => unknown }).getState = () => ({
      user: { role: "LAWYER" },
    });
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText("auth.email"), "test@example.com");
    await user.type(screen.getByLabelText("auth.password"), "password123");
    await user.click(screen.getByRole("button", { name: "auth.loginButton" }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/lawyer");
    });
  });

  it("uses callbackUrl from search params", async () => {
    mockLogin.mockResolvedValue(undefined);
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams("callbackUrl=/booking/lawyer-1/service"),
    );
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText("auth.email"), "test@example.com");
    await user.type(screen.getByLabelText("auth.password"), "password123");
    await user.click(screen.getByRole("button", { name: "auth.loginButton" }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/booking/lawyer-1/service");
    });
  });

  it("shows error toast on login failure", async () => {
    mockLogin.mockRejectedValue(new Error("Invalid credentials"));
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText("auth.email"), "test@example.com");
    await user.type(screen.getByLabelText("auth.password"), "wrongpass1");
    await user.click(screen.getByRole("button", { name: "auth.loginButton" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });
  });

  it("password visibility toggle works", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);
    const passwordInput = screen.getByLabelText("auth.password");

    expect(passwordInput).toHaveAttribute("type", "password");

    const toggleButtons = screen.getAllByRole("button").filter(
      (btn) => btn.getAttribute("tabindex") === "-1",
    );
    await user.click(toggleButtons[0]);

    expect(passwordInput).toHaveAttribute("type", "text");
  });
});
