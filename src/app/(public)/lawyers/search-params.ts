import {
  createLoader,
  parseAsString,
  parseAsInteger,
  parseAsFloat,
  parseAsStringLiteral,
} from "nuqs/server";

const sortOptions = [
  "rating",
  "price_asc",
  "price_desc",
  "experience",
  "newest",
] as const;

export const lawyerFilterParsers = {
  q: parseAsString.withDefault(""),
  area: parseAsString.withDefault(""),
  lang: parseAsString.withDefault(""),
  location: parseAsString.withDefault(""),
  minPrice: parseAsFloat,
  maxPrice: parseAsFloat,
  minRating: parseAsFloat,
  experienceMin: parseAsInteger,
  experienceMax: parseAsInteger,
  sortBy: parseAsStringLiteral(sortOptions).withDefault("rating"),
  page: parseAsInteger.withDefault(1),
};

export const loadLawyerSearchParams = createLoader(lawyerFilterParsers);
