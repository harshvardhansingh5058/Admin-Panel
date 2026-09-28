'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminNavbar from '../components/admin/AdminNavbar';
import { getToken, initAuthHeader } from '@/lib/adminApi';

export default function Admin({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    if (!getToken()) {
      router.replace('/auth');
    } else {
      initAuthHeader(); // Restore token into axios.defaults on page load/refresh
    }
  }, []);

  // Server & first render → nothing (avoids hydration mismatch)
  if (!mounted) return null;

  // Client mounted but no token → nothing (redirect in progress)
  if (!getToken()) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <AdminSidebar collapsed={collapsed} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminNavbar onToggleSidebar={() => setCollapsed(!collapsed)} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
