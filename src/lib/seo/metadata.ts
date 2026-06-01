import type { Metadata } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";
const SITE_NAME = "GLegal";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article" | "profile";
  noIndex?: boolean;
  locale?: string;
}

export function createMetadata({
  title,
  description,
  path,
  image = "/og/default.png",
  type = "website",
  noIndex = false,
  locale = "az",
}: PageMetadataOptions): Metadata {
  const url = `${APP_URL}${path}`;

  const localeMap: Record<string, string> = {
    az: "az_AZ",
    ru: "ru_RU",
    en: "en_US",
    tr: "tr_TR",
  };

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        "az-AZ": `${APP_URL}${path}`,
        "ru-RU": `${APP_URL}${path}`,
        "en-US": `${APP_URL}${path}`,
        "tr-TR": `${APP_URL}${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type,
      locale: localeMap[locale] || "az_AZ",
      images: [
        {
          url: image.startsWith("http") ? image : `${APP_URL}${image}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.startsWith("http") ? image : `${APP_URL}${image}`],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}
