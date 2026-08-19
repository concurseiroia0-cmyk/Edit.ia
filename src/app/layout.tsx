import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Freebuff Editor",
  description: "Editor de vídeo local com Remotion",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="bg-editor-bg text-editor-text antialiased">
        {children}
      </body>
    </html>
  );
}
