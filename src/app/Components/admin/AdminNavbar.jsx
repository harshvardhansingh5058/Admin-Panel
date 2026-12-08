'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { faBars } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { clearToken, adminApi } from '@/lib/adminApi'
import { getApiError } from '@/lib/apiError'
import ThemeSwitcher from './shared/ThemeSwitcher'

function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'AD'
}

export default function AdminNavbar({ onToggleSidebar }) {
  const router = useRouter()
  const [admin, setAdmin] = useState({ name: '', profileImage: '' })

  const fetchProfile = useCallback(() => {
    adminApi.get('/profile')
      .then(res => {
        const baseUrl = res.data?._baseUrl ?? ''
        const d = res.data?._data || res.data?.data || res.data
        const fullProfileImage = d.profileImage
          ? (d.profileImage.startsWith('http') ? d.profileImage : baseUrl + d.profileImage)
          : ''
        setAdmin({ name: d.name || '', profileImage: fullProfileImage })
      })
      .catch((err) => {
        console.warn('[AdminNavbar] Profile fetch failed:', getApiError(err))
      })
  }, [])

  useEffect(() => {
    fetchProfile()

    const handleProfileUpdated = (e) => {
      const detail = e?.detail
      if (detail && (detail.profileImage !== undefined || detail.name !== undefined)) {
        setAdmin((prev) => ({
          name: detail.name ?? prev.name,
          profileImage: detail.profileImage ?? prev.profileImage,
        }))
      } else {
        fetchProfile()
      }
    }

    window.addEventListener('admin-profile-updated', handleProfileUpdated)
    return () => window.removeEventListener('admin-profile-updated', handleProfileUpdated)
  }, [fetchProfile])

  const handleLogout = () => {
    clearToken()
    router.replace('/auth')
  }

  return (
    <header className="h-16 w-full flex items-center justify-between px-5 bg-surface border-b border-border shadow-xs sticky top-0 z-20">
      {/* Left: sidebar toggle */}
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
        className="w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:bg-surface-muted transition cursor-pointer"
      >
        <FontAwesomeIcon icon={faBars} />
      </button>

      {/* Right: theme switch + profile dropdown */}
      <div className="flex items-center gap-3">
        <ThemeSwitcher />

        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Open profile menu">
            <Avatar className="w-9 h-9 cursor-pointer border border-border">
              {admin.profileImage && (
                <AvatarImage key={admin.profileImage} src={admin.profileImage} alt={admin.name} />
              )}
              <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-sm">
                {getInitials(admin.name)}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {admin.name && (
              <>
                <div className="px-3 py-2">
                  <p className="text-xs font-semibold text-text-primary truncate">{admin.name}</p>
                  <p className="text-[10px] text-text-muted">Administrator</p>
                </div>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => router.push('/admin-panel/profile')}
            >
              My Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-danger focus:text-danger cursor-pointer"
              onClick={handleLogout}
            >
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
