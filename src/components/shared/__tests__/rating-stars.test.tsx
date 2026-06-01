import { render, screen } from "@testing-library/react";
import { RatingStars } from "@/components/shared/rating-stars";

describe("RatingStars", () => {
  it("renders 5 star SVGs", () => {
    const { container } = render(<RatingStars rating={3} />);
    expect(container.querySelectorAll("svg")).toHaveLength(5);
  });

  it("shows count when showCount is true and count is provided", () => {
    render(<RatingStars rating={4.5} count={120} showCount />);
    expect(screen.getByText("(120)")).toBeInTheDocument();
  });

  it("does not show count when showCount is false", () => {
    render(<RatingStars rating={4.5} count={120} showCount={false} />);
    expect(screen.queryByText("(120)")).not.toBeInTheDocument();
  });

  it("does not show count when count is undefined", () => {
    render(<RatingStars rating={4.5} showCount />);
    expect(screen.queryByText(/\(\d+\)/)).not.toBeInTheDocument();
  });
});
