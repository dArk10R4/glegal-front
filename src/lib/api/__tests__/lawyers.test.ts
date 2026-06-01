vi.mock("@/lib/api/client", () => ({
  default: {
    get: vi.fn(),
  },
}));

import apiClient from "@/lib/api/client";
import { lawyersApi } from "@/lib/api/lawyers";

describe("lawyersApi", () => {
  it("search calls GET /lawyers with params", () => {
    const params = { query: "tax", page: 1, limit: 10 };
    lawyersApi.search(params);
    expect(apiClient.get).toHaveBeenCalledWith("/lawyers", { params });
  });

  it("getBySlug calls GET /lawyers/:slug", () => {
    lawyersApi.getBySlug("john-doe");
    expect(apiClient.get).toHaveBeenCalledWith("/lawyers/john-doe");
  });

  it("getServices calls GET /lawyers/:id/services", () => {
    lawyersApi.getServices("lawyer-1");
    expect(apiClient.get).toHaveBeenCalledWith("/lawyers/lawyer-1/services");
  });

  it("getReviews calls GET /lawyers/:id/reviews with params", () => {
    lawyersApi.getReviews("lawyer-1", { page: 2, size: 5 });
    expect(apiClient.get).toHaveBeenCalledWith("/lawyers/lawyer-1/reviews", {
      params: { page: 2, size: 5 },
    });
  });

  it("getSlots calls GET /lawyers/:id/slots with month and serviceId", () => {
    lawyersApi.getSlots("lawyer-1", "2025-04", "service-1");
    expect(apiClient.get).toHaveBeenCalledWith("/lawyers/lawyer-1/slots", {
      params: { month: "2025-04", serviceId: "service-1" },
    });
  });
});
