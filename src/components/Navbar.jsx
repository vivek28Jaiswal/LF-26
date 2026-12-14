import { useEffect, useState } from 'react'
import { DotsSixVertical, Moon } from '@phosphor-icons/react'

function getBerlinTime() {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Europe/Berlin',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export default function Navbar() {
  const [time, setTime] = useState(getBerlinTime)

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getBerlinTime())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <header className="fixed top-0 left-0 right-0 w-full px-6 md:px-10 pt-5 md:pt-7 flex items-center justify-between select-none z-50">
      {/* Left: Location */}
      <div className="text-[12px] md:text-[13px] font-bold tracking-tight uppercase text-[#0121B1]">
        BERLIN
      </div>

      {/* Center: Menu Pill */}
      <nav
        aria-label="Primary navigation"
        className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3 md:gap-4 bg-[#0121B1] text-white rounded-full pl-3 pr-1.5 py-1.5"
      >
        <button
          type="button"
          className="flex items-center gap-1.5 text-[12px] md:text-[13px] font-medium cursor-pointer"
        >
          <DotsSixVertical size={15} weight="bold" className="opacity-70" />
          <span>Menu</span>
        </button>

        <button
          type="button"
          aria-label="Toggle theme"
          className="flex items-center justify-center opacity-90 hover:opacity-100 cursor-pointer px-1"
        >
          <Moon size={14} weight="regular" />
        </button>

        <div className="bg-white/15 text-white text-[11px] md:text-[12px] font-medium px-2.5 py-0.5 rounded-full tabular-nums">
          {time}
        </div>
      </nav>

      {/* Right: Socials */}
      <div className="text-[12px] md:text-[13px] font-bold tracking-tight uppercase whitespace-nowrap">
        <a href="#insta" className="text-[#0121B1]">
          INSTA,{' '}
        </a>
        <a href="#x" className="text-[#0121B1]/25">
          X,{' '}
        </a>
        <a href="#behance" className="text-[#0121B1]/25">
          BEHANCE
        </a>
      </div>
    </header>
  )
}
