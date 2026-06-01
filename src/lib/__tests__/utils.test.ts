import { cn, extractErrorMessage } from "@/lib/utils";
import { AxiosError, type AxiosResponse } from "axios";

describe("cn", () => {
  it("merges class names", () => {
    expect(cn("px-2", "py-1")).toBe("px-2 py-1");
  });

  it("handles conditional classes", () => {
    expect(cn("base", false && "hidden")).toBe("base");
  });

  it("resolves tailwind conflicts", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("handles empty inputs", () => {
    expect(cn()).toBe("");
    expect(cn("", undefined, null)).toBe("");
  });
});

describe("extractErrorMessage", () => {
  it("returns string message from AxiosError", () => {
    const error = new AxiosError("fail", "ERR", undefined, undefined, {
      data: { message: "Invalid email" },
    } as AxiosResponse);
    expect(extractErrorMessage(error)).toBe("Invalid email");
  });

  it("returns first item when message is an array", () => {
    const error = new AxiosError("fail", "ERR", undefined, undefined, {
      data: { message: ["Field required", "Too short"] },
    } as AxiosResponse);
    expect(extractErrorMessage(error)).toBe("Field required");
  });

  it("returns fallback for AxiosError without message", () => {
    const error = new AxiosError("fail", "ERR", undefined, undefined, {
      data: { code: 400 },
    } as AxiosResponse);
    expect(extractErrorMessage(error)).toBe("An unexpected error occurred");
  });

  it("returns fallback for non-Axios errors", () => {
    expect(extractErrorMessage(new Error("oops"))).toBe(
      "An unexpected error occurred",
    );
    expect(extractErrorMessage("string error")).toBe(
      "An unexpected error occurred",
    );
  });
});
