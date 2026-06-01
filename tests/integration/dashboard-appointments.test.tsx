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
vi.mock("@/lib/api/bookings", () => ({
  bookingsApi: {
    getClientBookings: vi.fn(),
    cancelBooking: vi.fn(),
  },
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
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { bookingsApi } from "@/lib/api/bookings";
import AppointmentsPage from "@/app/(dashboard)/dashboard/appointments/page";
import { renderWithProviders } from "@/test/helpers";

const mockBookings = [
  {
    id: "b1",
    date: "2025-04-15",
    startTime: "09:00",
    endTime: "10:00",
    status: "CONFIRMED",
    meetingType: "ONLINE",
    lawyer: { user: { name: "Jane Lawyer" } },
    service: { name: "Tax Consultation", priceAzn: "100" },
  },
  {
    id: "b2",
    date: "2025-04-16",
    startTime: "14:00",
    endTime: "15:00",
    status: "COMPLETED",
    meetingType: "IN_PERSON",
    review: null,
    lawyer: { user: { name: "Bob Attorney" } },
    service: { name: "Contract Review", priceAzn: "200" },
  },
];

beforeEach(() => {
  vi.mocked(bookingsApi.getClientBookings).mockResolvedValue({
    data: mockBookings,
  } as never);
  vi.mocked(bookingsApi.cancelBooking).mockReset();
});

describe("AppointmentsPage", () => {
  it("renders booking list with lawyer names", async () => {
    renderWithProviders(<AppointmentsPage />);

    await waitFor(() => {
      expect(screen.getByText("Jane Lawyer")).toBeInTheDocument();
      expect(screen.getByText("Bob Attorney")).toBeInTheDocument();
    });
  });

  it("shows empty state when no bookings", async () => {
    vi.mocked(bookingsApi.getClientBookings).mockResolvedValue({
      data: [],
    } as never);
    renderWithProviders(<AppointmentsPage />);

    await waitFor(() => {
      expect(screen.getByText("dashboard.noAppointments")).toBeInTheDocument();
    });
  });

  it("cancel button opens confirmation dialog", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppointmentsPage />);

    await waitFor(() => {
      expect(screen.getByText("Jane Lawyer")).toBeInTheDocument();
    });

    const cancelButtons = screen.getAllByRole("button", { name: /common\.cancel/i });
    await user.click(cancelButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
    });
  });

  it("confirm cancel calls bookingsApi.cancelBooking", async () => {
    vi.mocked(bookingsApi.cancelBooking).mockResolvedValue({} as never);
    const user = userEvent.setup();
    renderWithProviders(<AppointmentsPage />);

    await waitFor(() => {
      expect(screen.getByText("Jane Lawyer")).toBeInTheDocument();
    });

    const cancelButtons = screen.getAllByRole("button", { name: /common\.cancel/i });
    await user.click(cancelButtons[0]);

    await waitFor(() => {
      expect(screen.getByText("common.confirm")).toBeInTheDocument();
    });

    await user.click(screen.getByText("common.confirm"));

    await waitFor(() => {
      expect(bookingsApi.cancelBooking).toHaveBeenCalledWith("b1");
    });
  });

  it("shows success toast after cancel", async () => {
    vi.mocked(bookingsApi.cancelBooking).mockResolvedValue({} as never);
    const user = userEvent.setup();
    renderWithProviders(<AppointmentsPage />);

    await waitFor(() => {
      expect(screen.getByText("Jane Lawyer")).toBeInTheDocument();
    });

    const cancelButtons = screen.getAllByRole("button", { name: /common\.cancel/i });
    await user.click(cancelButtons[0]);

    await waitFor(() => {
      expect(screen.getByText("common.confirm")).toBeInTheDocument();
    });
    await user.click(screen.getByText("common.confirm"));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalled();
    });
  });

  it("review button appears for completed bookings without review", async () => {
    renderWithProviders(<AppointmentsPage />);

    await waitFor(() => {
      expect(screen.getByText("Bob Attorney")).toBeInTheDocument();
    });

    const reviewLinks = screen.getAllByText("dashboard.reviews");
    const reviewLink = reviewLinks.find((el) => el.closest("a"));
    expect(reviewLink?.closest("a")).toHaveAttribute("href", "/dashboard/reviews?bookingId=b2");
  });
});
