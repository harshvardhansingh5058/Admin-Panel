import "@/app/assets/css/style.css"
import '@fortawesome/fontawesome-svg-core/styles.css';
import { config } from '@fortawesome/fontawesome-svg-core';
config.autoAddCss = false;

export const metadata = {
  title: "Admin Panel",
  description: "E-Commerce Admin Panel",
};

export default function RootLayout({ children }) {
  return (
    <html>
      <body suppressHydrationWarning={true}>
        {children}
      </body>
    </html>
  );
}