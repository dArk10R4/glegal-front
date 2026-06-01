vi.mock("next/navigation", () => ({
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
vi.mock("@/lib/i18n/use-locale", () => ({
  useLocale: vi.fn(() => ({ locale: "en", setLocale: vi.fn() })),
}));
vi.mock("@/lib/api/reviews", () => ({
  reviewsApi: {
    getClientReviews: vi.fn(),
    create: vi.fn(),
  },
}));

import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { reviewsApi } from "@/lib/api/reviews";
import ReviewsPage from "@/app/(dashboard)/dashboard/reviews/page";
import { renderWithProviders } from "@/test/helpers";

const mockReviews = [
  {
    id: "r1",
    rating: 5,
    comment: "Excellent lawyer!",
    createdAt: new Date().toISOString(),
    bookingId: "b1",
  },
  {
    id: "r2",
    rating: 3,
    comment: null,
    createdAt: new Date().toISOString(),
    bookingId: "b2",
  },
];

beforeEach(() => {
  vi.mocked(reviewsApi.getClientReviews).mockResolvedValue({
    data: mockReviews,
  } as never);
  vi.mocked(reviewsApi.create).mockReset();
  vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams());
});

describe("ReviewsPage", () => {
  it("renders review list with comments", async () => {
    renderWithProviders(<ReviewsPage />);

    await waitFor(() => {
      expect(screen.getByText("Excellent lawyer!")).toBeInTheDocument();
    });
  });

  it("shows empty state when no reviews", async () => {
    vi.mocked(reviewsApi.getClientReviews).mockResolvedValue({
      data: [],
    } as never);
    renderWithProviders(<ReviewsPage />);

    await waitFor(() => {
      expect(screen.getByText("common.noResults")).toBeInTheDocument();
    });
  });

  it("opens review dialog when bookingId is in URL", async () => {
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams("bookingId=b3"),
    );
    renderWithProviders(<ReviewsPage />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("booking.notes")).toBeInTheDocument();
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("submit button is disabled when rating is 0", async () => {
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams("bookingId=b3"),
    );
    renderWithProviders(<ReviewsPage />);

    await waitFor(() => {
      const submitButtons = screen.getAllByText("common.confirm");
      const dialogSubmit = submitButtons.find(
        (btn) => btn.closest("[role='dialog']") || btn.tagName === "BUTTON",
      );
      expect(dialogSubmit).toBeDisabled();
    });
  });

  it("calls reviewsApi.create with correct data", async () => {
    vi.mocked(reviewsApi.create).mockResolvedValue({ data: {} } as never);
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams("bookingId=b3"),
    );
    const user = userEvent.setup();
    renderWithProviders(<ReviewsPage />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("booking.notes")).toBeInTheDocument();
    });

    const starButtons = screen.getAllByRole("button").filter(
      (btn) => btn.querySelector("svg.lucide-star"),
    );
    if (starButtons.length >= 4) {
      await user.click(starButtons[3]);
    }

    await user.type(screen.getByPlaceholderText("booking.notes"), "Great service");

    const submitButtons = screen.getAllByText("common.confirm");
    const dialogSubmit = submitButtons.find(
      (btn) => btn.tagName === "BUTTON" && !btn.hasAttribute("disabled"),
    );
    if (dialogSubmit) {
      await user.click(dialogSubmit);
    }

    await waitFor(() => {
      expect(reviewsApi.create).toHaveBeenCalledWith(
        expect.objectContaining({
          bookingId: "b3",
          rating: 4,
          comment: "Great service",
        }),
      );
    });
  });

  it("shows success toast after review submit", async () => {
    vi.mocked(reviewsApi.create).mockResolvedValue({ data: {} } as never);
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams("bookingId=b3"),
    );
    const user = userEvent.setup();
    renderWithProviders(<ReviewsPage />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("booking.notes")).toBeInTheDocument();
    });

    const starButtons = screen.getAllByRole("button").filter(
      (btn) => btn.querySelector("svg.lucide-star"),
    );
    if (starButtons.length >= 5) {
      await user.click(starButtons[4]);
    }

    const submitButtons = screen.getAllByText("common.confirm");
    const dialogSubmit = submitButtons.find(
      (btn) => btn.tagName === "BUTTON" && !btn.hasAttribute("disabled"),
    );
    if (dialogSubmit) {
      await user.click(dialogSubmit);
    }

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalled();
    });
  });
});
