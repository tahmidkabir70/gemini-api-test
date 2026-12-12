
import "./globals.css";

export const metadata = {
  title: "Gemini API Lab",
  description: "Secure Gemini API Testing Dashboard",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
