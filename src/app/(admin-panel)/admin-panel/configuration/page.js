import ConfigurationPage from "@/app/Components/admin/configuration/ConfigurationPage";

export const metadata = {
  title: "Configuration | Admin Panel",
  description: "Manage social links configuration and payment gateways",
};

export default function page() {
  return <ConfigurationPage />;
}
