vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({ push: vi.fn() })),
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
  return { useAuthStore: store };
});

import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { RegisterForm } from "@/app/(auth)/register/register-form";
import { renderWithProviders } from "@/test/helpers";

const mockPush = vi.fn();
const mockRegister = vi.fn();

beforeEach(() => {
  mockPush.mockClear();
  mockRegister.mockClear();
  vi.mocked(useRouter).mockReturnValue({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  } as ReturnType<typeof useRouter>);
  vi.mocked(useAuthStore).mockImplementation((selector: unknown) => {
    const state = { register: mockRegister };
    return typeof selector === "function" ? (selector as (s: typeof state) => unknown)(state) : state;
  });
});

describe("RegisterForm", () => {
  it("renders all fields", () => {
    renderWithProviders(<RegisterForm />);
    expect(screen.getByLabelText("auth.name")).toBeInTheDocument();
    expect(screen.getByLabelText("auth.email")).toBeInTheDocument();
    expect(screen.getByLabelText("auth.phone")).toBeInTheDocument();
    expect(screen.getByLabelText("auth.password")).toBeInTheDocument();
  });

  it("renders role tabs", () => {
    renderWithProviders(<RegisterForm />);
    expect(screen.getByText("auth.roleClient")).toBeInTheDocument();
    expect(screen.getByText("auth.roleLawyer")).toBeInTheDocument();
  });

  it("shows validation errors on empty submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterForm />);

    await user.click(screen.getByRole("button", { name: "auth.registerButton" }));

    await waitFor(() => {
      expect(screen.getByText(/Ad tələb olunur/)).toBeInTheDocument();
    });
  });

  it("calls register with correct data for CLIENT", async () => {
    mockRegister.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderWithProviders(<RegisterForm />);

    await user.type(screen.getByLabelText("auth.name"), "John Doe");
    await user.type(screen.getByLabelText("auth.email"), "john@example.com");
    await user.type(screen.getByLabelText("auth.password"), "password123");
    await user.click(screen.getByRole("button", { name: "auth.registerButton" }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "John Doe",
          email: "john@example.com",
          password: "password123",
          role: "CLIENT",
        }),
      );
    });
  });

  it("redirects to /dashboard for CLIENT", async () => {
    mockRegister.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderWithProviders(<RegisterForm />);

    await user.type(screen.getByLabelText("auth.name"), "John Doe");
    await user.type(screen.getByLabelText("auth.email"), "john@example.com");
    await user.type(screen.getByLabelText("auth.password"), "password123");
    await user.click(screen.getByRole("button", { name: "auth.registerButton" }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("shows error toast on failure", async () => {
    mockRegister.mockRejectedValue(new Error("Email already exists"));
    const user = userEvent.setup();
    renderWithProviders(<RegisterForm />);

    await user.type(screen.getByLabelText("auth.name"), "John Doe");
    await user.type(screen.getByLabelText("auth.email"), "john@example.com");
    await user.type(screen.getByLabelText("auth.password"), "password123");
    await user.click(screen.getByRole("button", { name: "auth.registerButton" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });
  });
});
