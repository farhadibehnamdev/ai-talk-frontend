import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Talk - Practice English with AI",
  description:
    "Improve your English speaking skills through real-time conversations with an AI tutor. Get instant feedback on grammar, vocabulary, and fluency.",
  keywords: [
    "English learning",
    "AI tutor",
    "speaking practice",
    "conversation",
    "grammar",
    "language learning",
  ],
  authors: [{ name: "AI Talk" }],
  openGraph: {
    title: "AI Talk - Practice English with AI",
    description:
      "Improve your English speaking skills through real-time conversations with an AI tutor.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Talk - Practice English with AI",
    description:
      "Improve your English speaking skills through real-time conversations with an AI tutor.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#3b82f6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="AI Talk" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        {/* Skip to main content for accessibility */}
        <a
          href="#main-content"
          className="skip-link sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-blue-500 focus:text-white"
        >
          Skip to main content
        </a>

        {/* Main application content */}
        <div id="main-content">{children}</div>

        {/* Portal container for modals */}
        <div id="modal-root" />
      </body>
    </html>
  );
}
