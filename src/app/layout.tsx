import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "HAWK Brand System",
  description: "A personal technology identity system — 轻奢 · 现代 · 智能",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%23141414'/><path d='M17 15H24V28H40V15H47V49H40V35H24V49H17Z' fill='%23D4AF37'/><circle cx='51' cy='51' r='4' fill='%2339C7B0'/></svg>",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var valid = { dark: 1, light: 1, jihuo: 1, "jihuo-dark": 1, xiaohuo: 1, "xiaohuo-night": 1 };
                var theme = localStorage.getItem("hawk-theme") || "system";
                var resolved = theme === "system"
                  ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
                  : (valid[theme] ? theme : "light");
                document.documentElement.setAttribute("data-theme", resolved);
              })();
            `,
          }}
        />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
