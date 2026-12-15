import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { CLUB_CONTACT } from "@/data/sample-data";
import "./globals.css";

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-bricolage-grotesque",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://voleaph.vercel.app"),
  title: {
    default: "Volea | Indoor Pickleball, Wellness & Cafe",
    template: "%s | Volea",
  },
  description:
    "Portfolio concept for Volea Sports & Wellness Club in Tanay, Rizal — four indoor pickleball courts, a Reformer Pilates studio, and a courtside cafe.",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Volea | Indoor Pickleball, Wellness & Cafe (Concept Demo)",
    description:
      "Interactive booking concept for an indoor pickleball hall, Reformer Pilates studio, and courtside cafe.",
    type: "website",
    images: [
      {
        url: "/images/volea_indoor_pickleball_courts.webp",
        width: 1200,
        height: 750,
        alt: "Volea Indoor Pickleball Courts",
      },
    ],
  },
  icons: {
    icon: [{ url: "/images/volea-favicon.png", type: "image/png" }],
    apple: "/images/volea-favicon.png",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SportsActivityLocation",
  name: "Volea Sports & Wellness Club (Concept Demo)",
  description:
    "Portfolio concept project — no real bookings or payments. Four indoor pickleball courts, Reformer Pilates studio, and courtside cafe.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "18 Clubhouse Drive, Barangay Plaza Aldea",
    addressLocality: "Tanay",
    addressRegion: "Rizal",
    postalCode: "1980",
    addressCountry: "PH",
  },
  openingHours: "Mo-Su 06:00-22:00",
  email: CLUB_CONTACT.email,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolageGrotesque.variable} ${dmSans.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-light-background text-light-on-surface font-body min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
