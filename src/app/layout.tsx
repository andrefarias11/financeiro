import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/context/theme-context";
import { FinanceProvider } from "@/context/finance-context";
import { AppShell } from "@/components/layout/app-shell";
import { SwRegister } from "@/components/pwa/sw-register";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pulso — Consultor Financeiro Pessoal",
  description:
    "Organize suas finanças no iPhone com regra 50/30/20, score de saúde financeira, limites por categoria e funcionamento offline.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Pulso",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#090A0D" },
    { media: "(prefers-color-scheme: light)", color: "#F2F4F7" },
  ],
};

const themeInitScript = `
(function(){
  try {
    var saved = localStorage.getItem('pulso-theme');
    var root = document.documentElement;
    if (saved === 'light') {
      root.classList.remove('dark');
      document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){ m.setAttribute('content', '#F2F4F7'); });
    } else {
      root.classList.add('dark');
      document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){ m.setAttribute('content', '#090A0D'); });
    }
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased bg-background text-foreground selection:bg-accent/30">
        <ThemeProvider>
          <FinanceProvider>
            <AppShell>{children}</AppShell>
            <SwRegister />
          </FinanceProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
