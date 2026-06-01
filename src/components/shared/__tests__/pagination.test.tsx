vi.mock("@/components/ui/button", () => ({
  Button: ({
    children,
    onClick,
    disabled,
    ...props
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
    [key: string]: unknown;
  }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={props["aria-label"] as string | undefined}
      aria-current={props["aria-current"] as string | undefined}
    >
      {children}
    </button>
  ),
}));

import { render, screen, fireEvent } from "@testing-library/react";
import { Pagination } from "@/components/shared/pagination";

describe("Pagination", () => {
  it("returns null when totalPages <= 1", () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} onPageChange={vi.fn()} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders all page buttons for small page counts", () => {
    const onChange = vi.fn();
    render(
      <Pagination currentPage={1} totalPages={5} onPageChange={onChange} />,
    );
    for (let i = 1; i <= 5; i++) {
      expect(screen.getByText(String(i))).toBeInTheDocument();
    }
  });

  it("renders ellipsis for large page counts", () => {
    render(
      <Pagination currentPage={5} totalPages={20} onPageChange={vi.fn()} />,
    );
    const ellipses = screen.getAllByText("...");
    expect(ellipses.length).toBeGreaterThanOrEqual(1);
  });

  it("previous button is disabled on page 1", () => {
    render(
      <Pagination currentPage={1} totalPages={5} onPageChange={vi.fn()} />,
    );
    const prevButton = screen.getByLabelText("Previous page");
    expect(prevButton).toBeDisabled();
  });

  it("next button is disabled on last page", () => {
    render(
      <Pagination currentPage={5} totalPages={5} onPageChange={vi.fn()} />,
    );
    const nextButton = screen.getByLabelText("Next page");
    expect(nextButton).toBeDisabled();
  });

  it("calls onPageChange with correct page number on click", () => {
    const onChange = vi.fn();
    render(
      <Pagination currentPage={3} totalPages={10} onPageChange={onChange} />,
    );
    fireEvent.click(screen.getByText("4"));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("calls onPageChange with previous page on prev click", () => {
    const onChange = vi.fn();
    render(
      <Pagination currentPage={3} totalPages={10} onPageChange={onChange} />,
    );
    fireEvent.click(screen.getByLabelText("Previous page"));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("current page has aria-current='page'", () => {
    render(
      <Pagination currentPage={3} totalPages={5} onPageChange={vi.fn()} />,
    );
    const currentButton = screen.getByText("3");
    expect(currentButton).toHaveAttribute("aria-current", "page");
  });
});
