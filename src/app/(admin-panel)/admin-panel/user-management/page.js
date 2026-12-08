import { Suspense } from "react";
import UserManagementPage from "@/app/Components/admin/user-management/UserManagementPage";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-text-muted">Loading user management...</div>}>
      <UserManagementPage />
    </Suspense>
  );
}
