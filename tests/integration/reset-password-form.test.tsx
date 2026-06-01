vi.mock("next/navigation", () => ({
  useSearchParams: vi.fn(() => new URLSearchParams("token=valid-token")),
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
  authApi: { resetPassword: vi.fn() },
}));

import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { authApi } from "@/lib/api/auth";
import { ResetPasswordForm } from "@/app/(auth)/reset-password/reset-password-form";
import { renderWithProviders } from "@/test/helpers";

beforeEach(() => {
  vi.mocked(authApi.resetPassword).mockReset();
  vi.mocked(useSearchParams).mockReturnValue(
    new URLSearchParams("token=valid-token"),
  );
});

describe("ResetPasswordForm", () => {
  it("shows error state when no token in URL", () => {
    vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams());
    renderWithProviders(<ResetPasswordForm />);
    expect(screen.getByText("auth.emailVerifyError")).toBeInTheDocument();
  });

  it("renders password form when token is present", () => {
    renderWithProviders(<ResetPasswordForm />);
    expect(screen.getByLabelText("auth.newPassword")).toBeInTheDocument();
    expect(screen.getByLabelText("auth.confirmPassword")).toBeInTheDocument();
  });

  it("shows validation error for short password", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ResetPasswordForm />);

    await user.type(screen.getByLabelText("auth.newPassword"), "short");
    await user.type(screen.getByLabelText("auth.confirmPassword"), "short");
    await user.click(screen.getByRole("button", { name: "auth.resetPassword" }));

    await waitFor(() => {
      expect(screen.getByText(/minimum 8/i)).toBeInTheDocument();
    });
  });

  it("shows validation error for mismatched passwords", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ResetPasswordForm />);

    await user.type(screen.getByLabelText("auth.newPassword"), "password123");
    await user.type(screen.getByLabelText("auth.confirmPassword"), "different1");
    await user.click(screen.getByRole("button", { name: "auth.resetPassword" }));

    await waitFor(() => {
      expect(screen.getByText(/uyğun gəlmir/i)).toBeInTheDocument();
    });
  });

  it("calls authApi.resetPassword with token and password", async () => {
    vi.mocked(authApi.resetPassword).mockResolvedValue({} as never);
    const user = userEvent.setup();
    renderWithProviders(<ResetPasswordForm />);

    await user.type(screen.getByLabelText("auth.newPassword"), "newpass123");
    await user.type(screen.getByLabelText("auth.confirmPassword"), "newpass123");
    await user.click(screen.getByRole("button", { name: "auth.resetPassword" }));

    await waitFor(() => {
      expect(authApi.resetPassword).toHaveBeenCalledWith("valid-token", "newpass123");
    });
  });

  it("transitions to success state after reset", async () => {
    vi.mocked(authApi.resetPassword).mockResolvedValue({} as never);
    const user = userEvent.setup();
    renderWithProviders(<ResetPasswordForm />);

    await user.type(screen.getByLabelText("auth.newPassword"), "newpass123");
    await user.type(screen.getByLabelText("auth.confirmPassword"), "newpass123");
    await user.click(screen.getByRole("button", { name: "auth.resetPassword" }));

    await waitFor(() => {
      expect(screen.getByText("auth.passwordResetSuccess")).toBeInTheDocument();
    });
  });

  it("shows toast for non-token API errors", async () => {
    vi.mocked(authApi.resetPassword).mockRejectedValue(new Error("Server error"));
    const user = userEvent.setup();
    renderWithProviders(<ResetPasswordForm />);

    await user.type(screen.getByLabelText("auth.newPassword"), "newpass123");
    await user.type(screen.getByLabelText("auth.confirmPassword"), "newpass123");
    await user.click(screen.getByRole("button", { name: "auth.resetPassword" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });
  });
});
