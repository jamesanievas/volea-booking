import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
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
  title: {
    default: "Volea | Indoor Pickleball, Wellness & Cafe",
    template: "%s | Volea",
  },
  description:
    "Volea Sports & Wellness Club in Tanay, Rizal, featuring four indoor pickleball courts, a Reformer Pilates studio, and a courtside cafe.",
  icons: {
    icon: [{ url: "/images/volea-favicon.png", type: "image/png" }],
    apple: "/images/volea-favicon.png",
  },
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
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL@24,400,0&icon_names=auto_awesome,chat_bubble_outline,close,lock,open_in_full,pause,play_arrow,replay,schedule,upload_file,volume_off,volume_up&display=swap"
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
