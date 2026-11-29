import "./globals.css";
import AntiDevtool from "@/components/AntiDevtool";

export const metadata = {
  title: "Portofolio Noctenz",
  description:
    "portfolio website showcasing the work",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0b0d",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className="font-body antialiased"
        style={{
          "--font-display": "Minecraft, sans-serif",
          "--font-body": "Minecraft, sans-serif",
          "--font-mono": "Minecraft, sans-serif",
        }}>
        {children}
        <AntiDevtool />
      </body>
    </html>
  );
}