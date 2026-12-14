import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { DotsSixVertical, Globe, ListBullets, Moon } from '@phosphor-icons/react'

function getBerlinTime() {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Europe/Berlin',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export default function Navbar({
  isWorksActive = false,
  viewMode = 'collage',
  onChangeViewMode,
}) {
  const [time, setTime] = useState(getBerlinTime)
  const menuLayerRef = useRef(null)
  const worksLayerRef = useRef(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getBerlinTime())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const menuEl = menuLayerRef.current
    const worksEl = worksLayerRef.current
    if (!menuEl || !worksEl) return

    if (isFirstRender.current) {
      isFirstRender.current = false
      gsap.set(menuEl, {
        yPercent: isWorksActive ? -115 : 0,
        pointerEvents: isWorksActive ? 'none' : 'auto',
      })
      gsap.set(worksEl, {
        yPercent: isWorksActive ? 0 : 115,
        pointerEvents: isWorksActive ? 'auto' : 'none',
      })
      return
    }

    const outgoing = isWorksActive ? menuEl : worksEl
    const incoming = isWorksActive ? worksEl : menuEl

    gsap.killTweensOf([menuEl, worksEl])

    gsap.set(outgoing, { pointerEvents: 'none' })
    gsap.set(incoming, { yPercent: 115, pointerEvents: 'auto' })

    const tl = gsap.timeline()
    tl.to(
      outgoing,
      {
        yPercent: -115,
        duration: 0.52,
        ease: 'power4.inOut',
      },
      0
    ).to(
      incoming,
      {
        yPercent: 0,
        duration: 0.58,
        ease: 'expo.out',
      },
      0.06
    )

    return () => tl.kill()
  }, [isWorksActive])

  return (
    <>
      {/* Top Hero Header (Location + Socials) */}
      <header className="relative w-full px-6 md:px-10 pt-5 md:pt-7 flex items-center justify-between select-none z-20">
        <div className="text-[12px] md:text-[13px] font-bold tracking-tight uppercase text-[#0121B1]">
          BERLIN
        </div>

        <div className="text-[12px] md:text-[13px] font-bold tracking-tight uppercase whitespace-nowrap">
          {[
            { id: 'insta', label: 'INSTA,', href: '#insta' },
            { id: 'x', label: 'X,', href: '#x' },
            { id: 'behance', label: 'BEHANCE', href: '#behance' },
          ].map((item, idx) => (
            <a
              key={item.id}
              href={item.href}
              className="text-[#0121B1] hover:text-[#0121B1]/25 transition-colors duration-200"
            >
              {idx > 0 ? ' ' : ''}
              {item.label}
            </a>
          ))}
        </div>
      </header>

      {/* Fixed Center Morphing Pill */}
      <nav
        aria-label="Primary navigation"
        className="fixed top-5 md:top-6 left-1/2 -translate-x-1/2 z-50 w-[238px] h-[36px] bg-[#0121B1] text-white rounded-full overflow-hidden select-none shadow-sm"
      >
        {/* Default Menu State */}
        <div
          ref={menuLayerRef}
          className="absolute inset-0 flex items-center justify-between pl-3 pr-1.5 will-change-transform"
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
        </div>

        {/* Selected Works Toggle State */}
        <div
          ref={worksLayerRef}
          role="tablist"
          aria-label="Works view mode"
          className="absolute inset-0 flex items-center justify-between p-1 gap-1 will-change-transform"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'collage'}
            onClick={() => onChangeViewMode?.('collage')}
            className={`h-full px-3 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              viewMode === 'collage'
                ? 'bg-white/15 text-white'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <Globe size={13} weight="regular" />
            <span>Floating Collage</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'index'}
            onClick={() => onChangeViewMode?.('index')}
            className={`h-full px-3 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              viewMode === 'index'
                ? 'bg-white/15 text-white'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <ListBullets size={13} weight="regular" />
            <span>Index</span>
          </button>
        </div>
      </nav>
    </>
  )
}
