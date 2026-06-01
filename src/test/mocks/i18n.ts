export const mockSetLocale = vi.fn();

export const useLocale = vi.fn(() => ({
  locale: "en" as const,
  setLocale: mockSetLocale,
}));

export const useDictionary = vi.fn(() => ({
  dict: {},
  t: vi.fn((path: string) => path),
  isLoading: false,
}));
