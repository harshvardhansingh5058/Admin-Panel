import ProductCatalogsPage from "@/app/Components/admin/product-catalogs/ProductCatalogsPage";

export const metadata = {
  title: "Product Catalogs | Admin Panel",
  description: "Manage product categories, brands, colors, materials and products.",
};

export default function Page() {
  return <ProductCatalogsPage />;
}
