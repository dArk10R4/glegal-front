import { render, screen } from "@testing-library/react";
import { EmptyState } from "@/components/shared/empty-state";
import { FileX } from "lucide-react";

describe("EmptyState", () => {
  it("renders title", () => {
    render(<EmptyState title="No results found" />);
    expect(screen.getByText("No results found")).toBeInTheDocument();
  });

  it("renders description when provided", () => {
    render(
      <EmptyState
        title="No results"
        description="Try adjusting your search"
      />,
    );
    expect(screen.getByText("Try adjusting your search")).toBeInTheDocument();
  });

  it("does not render description when not provided", () => {
    const { container } = render(<EmptyState title="Empty" />);
    expect(container.querySelectorAll("p")).toHaveLength(0);
  });

  it("renders action when provided", () => {
    render(
      <EmptyState
        title="Empty"
        action={<button>Create new</button>}
      />,
    );
    expect(screen.getByRole("button", { name: "Create new" })).toBeInTheDocument();
  });

  it("uses custom icon when provided", () => {
    const { container } = render(
      <EmptyState title="No files" icon={FileX} />,
    );
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
