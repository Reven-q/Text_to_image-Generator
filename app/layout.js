import "./globals.css";

export const metadata = {
  title: "Puter Image Generator",
  description: "Generate images from text prompts with Puter.js and Next.js."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
