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
vi.mock("@/lib/i18n/use-locale", () => ({
  useLocale: vi.fn(() => ({ locale: "en", setLocale: vi.fn() })),
}));
vi.mock("@/stores/auth-store", () => {
  const store = vi.fn();
  return { useAuthStore: store };
});
vi.mock("@/lib/api/bookings", () => ({
  bookingsApi: { getClientBookings: vi.fn() },
}));
vi.mock("@/lib/api/chat", () => ({
  chatApi: { getUnreadCount: vi.fn() },
}));
vi.mock("framer-motion", () => ({
  motion: new Proxy({}, {
    get: (_: object, prop: string) => {
      return ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => {
        const filtered = Object.fromEntries(
          Object.entries(props).filter(([k]) =>
            !["initial", "animate", "exit", "transition", "variants", "whileHover", "whileTap", "whileInView", "viewport", "layout"].includes(k),
          ),
        );
        const Tag = prop as keyof React.JSX.IntrinsicElements;
        return <Tag {...filtered}>{children}</Tag>;
      };
    },
  }),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import { screen, waitFor } from "@testing-library/react";
import { useAuthStore } from "@/stores/auth-store";
import { bookingsApi } from "@/lib/api/bookings";
import { chatApi } from "@/lib/api/chat";
import DashboardOverviewPage from "@/app/(dashboard)/dashboard/page";
import { renderWithProviders } from "@/test/helpers";

const mockUser = { id: "u1", name: "John Doe", email: "john@example.com", role: "CLIENT" };

beforeEach(() => {
  vi.mocked(useAuthStore).mockImplementation((selector: unknown) => {
    const state = { user: mockUser };
    return typeof selector === "function" ? (selector as (s: typeof state) => unknown)(state) : state;
  });
});

describe("DashboardOverviewPage", () => {
  it("displays welcome message with user first name", async () => {
    vi.mocked(bookingsApi.getClientBookings).mockResolvedValue({
      data: [],
    } as never);
    vi.mocked(chatApi.getUnreadCount).mockResolvedValue({
      data: { count: 0 },
    } as never);

    renderWithProviders(<DashboardOverviewPage />);

    await waitFor(() => {
      expect(screen.getByText(/John/)).toBeInTheDocument();
    });
  });

  it("shows empty state when no upcoming bookings", async () => {
    vi.mocked(bookingsApi.getClientBookings).mockResolvedValue({
      data: [],
    } as never);
    vi.mocked(chatApi.getUnreadCount).mockResolvedValue({
      data: { count: 0 },
    } as never);

    renderWithProviders(<DashboardOverviewPage />);

    await waitFor(() => {
      expect(screen.getByText("dashboard.noAppointments")).toBeInTheDocument();
    });
  });

  it("renders upcoming booking cards", async () => {
    vi.mocked(bookingsApi.getClientBookings).mockResolvedValue({
      data: [
        {
          id: "b1",
          date: "2025-04-15",
          startTime: "09:00",
          endTime: "10:00",
          status: "CONFIRMED",
          meetingType: "ONLINE",
          lawyer: { user: { name: "Jane Lawyer" } },
          service: { name: "Consultation" },
        },
      ],
    } as never);
    vi.mocked(chatApi.getUnreadCount).mockResolvedValue({
      data: { count: 3 },
    } as never);

    renderWithProviders(<DashboardOverviewPage />);

    await waitFor(() => {
      expect(screen.getByText("Jane Lawyer")).toBeInTheDocument();
    });
  });

  it("displays stat card links", async () => {
    vi.mocked(bookingsApi.getClientBookings).mockResolvedValue({
      data: [],
    } as never);
    vi.mocked(chatApi.getUnreadCount).mockResolvedValue({
      data: { count: 2 },
    } as never);

    renderWithProviders(<DashboardOverviewPage />);

    await waitFor(() => {
      const appointmentsLink = screen.getByText("dashboard.appointments").closest("a");
      expect(appointmentsLink).toHaveAttribute("href", "/dashboard/appointments");
      const messagesLink = screen.getByText("dashboard.messages").closest("a");
      expect(messagesLink).toHaveAttribute("href", "/dashboard/messages");
    });
  });
});
