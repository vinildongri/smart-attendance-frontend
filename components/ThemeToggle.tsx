"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Sun, Moon, Monitor, Check, ChevronDown } from "lucide-react"

// Provider
export function ThemeProvider({ children, ...props }: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}

// Inline Theme Toggle Accordion (For Dropdown Menus)
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Prevent layout shift before theme loads
  if (!mounted) return <div className="h-12 w-full animate-pulse bg-slate-50 dark:bg-slate-800/50" />

  const getActiveText = () => {
    if (theme === 'system') return 'Auto'
    if (theme === 'dark') return 'Dark'
    return 'Light'
  }

  const getHeaderIcon = () => {
    if (theme === 'system') return <Monitor size={18} className="text-slate-500 dark:text-slate-400" />
    if (theme === 'dark') return <Moon size={18} className="text-slate-500 dark:text-slate-400" />
    return <Sun size={18} className="text-slate-500 dark:text-slate-400" />
  }

  return (
    <div className="flex flex-col w-full">
      {/* Accordion Header */}
      <button
        onClick={(e) => {
          e.stopPropagation(); // Stops parent dropdown from closing
          setIsExpanded(!isExpanded);
        }}
        className="flex cursor-pointer justify-between items-center w-full text-left px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-gray-800/80 transition-colors"
      >
        <div className="flex items-center gap-3">
          {getHeaderIcon()}
          <span>Theme: {getActiveText()}</span>
        </div>
        <ChevronDown size={16} className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {/* Accordion Content (The Options) */}
      {isExpanded && (
        <div className="bg-slate-50/50 dark:bg-gray-800/30 flex flex-col py-1">

          <button
            onClick={(e) => { e.stopPropagation(); setTheme('system'); }}
            className="flex items-start gap-3 w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="mt-0.5 w-5 flex justify-center shrink-0">
              {theme === 'system' ? <Check size={16} className="text-slate-900 dark:text-white" /> : null}
            </div>
            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Auto</span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">Use the same theme as your device</span>
            </div>
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); setTheme('light'); }}
            className="flex items-start gap-3 w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="mt-0.5 w-5 flex justify-center shrink-0">
              {theme === 'light' ? <Check size={16} className="text-slate-900 dark:text-white" /> : null}
            </div>
            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Light</span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">Light background with dark text</span>
            </div>
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); setTheme('dark'); }}
            className="flex items-start gap-3 w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="mt-0.5 w-5 flex justify-center shrink-0">
              {theme === 'dark' ? <Check size={16} className="text-slate-900 dark:text-white" /> : null}
            </div>
            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Dark</span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">Dark background with light text</span>
            </div>
          </button>

        </div>
      )}
    </div>
  )
}