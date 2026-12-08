import "@/app/assets/css/style.css"
import '@fortawesome/fontawesome-svg-core/styles.css';
import { config } from '@fortawesome/fontawesome-svg-core';
import { ThemeProvider } from "@/app/Components/admin/shared/ThemeProvider";

config.autoAddCss = false;

export const metadata = {
  title: "Admin Panel",
  description: "E-Commerce Admin Panel",
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var mode = localStorage.getItem('admin_theme');
    if (mode !== 'light' && mode !== 'dark' && mode !== 'system') mode = 'system';
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = mode === 'dark' || (mode === 'system' && prefersDark);
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning={true}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
