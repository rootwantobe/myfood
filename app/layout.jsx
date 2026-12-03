import { GeistSans } from "geist/font/sans";
import "./globals.css";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export const metadata = {
  title: "My Food · Nutrition & recipes",
  description: "Plan your meals, discover recipes and track your daily nutrition."
};

export default function RootLayout({ children }) {
  return <html lang="en" className={GeistSans.className}><body>{children}</body></html>;
}
