import type { Metadata } from "next";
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
  title: "Kanban de Insumos",
  description: "Sistema de Controle de Produção - Bluwe Cosméticos",
  icons: {
    icon: 'data:,', // ✅ Desabilita o favicon para evitar erro 500
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Inicializar variáveis de storage se não existirem
              if (typeof window !== 'undefined') {
                if (!window.localStorage.getItem('storageToken')) {
                  window.localStorage.setItem('storageToken', '');
                }
                if (!window.localStorage.getItem('storageSession')) {
                  window.localStorage.setItem('storageSession', '');
                }
                if (!window.localStorage.getItem('storageExpiresAt')) {
                  window.localStorage.setItem('storageExpiresAt', '');
                }
              }
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning={true}
      >
        {children}
      </body>
    </html>
  );
}
