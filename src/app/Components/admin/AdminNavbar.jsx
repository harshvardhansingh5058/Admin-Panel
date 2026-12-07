'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { faBars } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTheme } from '@/lib/useTheme'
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

function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'AD'
}

export default function AdminNavbar({ onToggleSidebar }) {
  const router = useRouter()
  const [admin, setAdmin] = useState({ name: '', profileImage: '' })
  const { isDark, toggleTheme } = useTheme()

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
    <header className="h-16 w-full flex items-center justify-between px-5 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-white/10 shadow-sm sticky top-0 z-20">
      {/* Left: sidebar toggle */}
      <button
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
        className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 transition"
      >
        <FontAwesomeIcon icon={faBars} className="text-gray-700" />
      </button>

      {/* Right: settings + profile dropdown */}
      <div className="flex items-center gap-3">
        {/* Theme toggle — sun (light) / moon (dark) */}
        <button
          id="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition"
        >
          {isDark ? (
            /* Sun icon */
            <svg className="w-5 h-5 text-yellow-400 transition-transform duration-300 rotate-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/>
              <line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/>
              <line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
          ) : (
            /* Moon icon */
            <svg className="w-5 h-5 text-gray-600 transition-transform duration-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
            </svg>
          )}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger>
            <Avatar className="w-9 h-9 cursor-pointer">
              {admin.profileImage && (
                <AvatarImage key={admin.profileImage} src={admin.profileImage} alt={admin.name} />
              )}
              <AvatarFallback className="bg-indigo-600 text-white font-semibold text-sm">
                {getInitials(admin.name)}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {admin.name && (
              <>
                <div className="px-3 py-2">
                  <p className="text-xs font-semibold text-gray-800 truncate">{admin.name}</p>
                  <p className="text-[10px] text-gray-400">Administrator</p>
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
              className="text-red-600 focus:text-red-600 cursor-pointer"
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