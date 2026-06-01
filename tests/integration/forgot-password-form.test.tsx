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
vi.mock("framer-motion", () => ({
  motion: new Proxy({}, {
    get: (_: object, prop: string) => {
      return ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => {
        const filtered = Object.fromEntries(
          Object.entries(props).filter(([k]) =>
            !["initial", "animate", "exit", "transition", "variants"].includes(k),
          ),
        );
        const Tag = prop as keyof React.JSX.IntrinsicElements;
        return <Tag {...filtered}>{children}</Tag>;
      };
    },
  }),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/lib/api/auth", () => ({
  authApi: { forgotPassword: vi.fn() },
}));

import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { authApi } from "@/lib/api/auth";
import { ForgotPasswordForm } from "@/app/(auth)/forgot-password/forgot-password-form";
import { renderWithProviders } from "@/test/helpers";

beforeEach(() => {
  vi.mocked(authApi.forgotPassword).mockReset();
});

describe("ForgotPasswordForm", () => {
  it("renders email field and submit button", () => {
    renderWithProviders(<ForgotPasswordForm />);
    expect(screen.getByLabelText("auth.email")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "auth.sendResetLink" })).toBeInTheDocument();
  });

  it("shows validation error on empty submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ForgotPasswordForm />);

    await user.click(screen.getByRole("button", { name: "auth.sendResetLink" }));

    await waitFor(() => {
      expect(screen.getByText(/e-poçt/i)).toBeInTheDocument();
    });
  });

  it("calls authApi.forgotPassword on valid submit", async () => {
    vi.mocked(authApi.forgotPassword).mockResolvedValue({} as never);
    const user = userEvent.setup();
    renderWithProviders(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText("auth.email"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "auth.sendResetLink" }));

    await waitFor(() => {
      expect(authApi.forgotPassword).toHaveBeenCalledWith("user@example.com");
    });
  });

  it("transitions to success state after successful API call", async () => {
    vi.mocked(authApi.forgotPassword).mockResolvedValue({} as never);
    const user = userEvent.setup();
    renderWithProviders(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText("auth.email"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "auth.sendResetLink" }));

    await waitFor(() => {
      expect(screen.getByText("auth.resetLinkSent")).toBeInTheDocument();
    });
  });

  it("shows error toast on API failure", async () => {
    vi.mocked(authApi.forgotPassword).mockRejectedValue(new Error("Server error"));
    const user = userEvent.setup();
    renderWithProviders(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText("auth.email"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "auth.sendResetLink" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });
  });
});
