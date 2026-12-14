import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  DotsSixVertical,
  Globe,
  ListBullets,
  Moon,
  Sun,
  X,
} from '@phosphor-icons/react'
import {
  HEADER_SOCIALS,
  MENU_ITEMS,
  OTHER_ITEMS,
  SOCIAL_ITEMS,
  getBerlinTime,
} from '../data/navigation'

export default function Navbar({
  isWorksActive = false,
  viewMode = 'collage',
  onChangeViewMode,
  isDark = false,
  onToggleTheme,
}) {
  const [time, setTime] = useState(getBerlinTime)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navWrapRef = useRef(null)
  const dropdownRef = useRef(null)
  const menuLayerRef = useRef(null)
  const worksLayerRef = useRef(null)
  const menuLabelRef = useRef(null)
  const closeLabelRef = useRef(null)
  const prevWorksActiveRef = useRef(isWorksActive)
  const prevMenuOpenRef = useRef(isMenuOpen)

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getBerlinTime())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Close menu on outside click, Escape, or any scroll
  useEffect(() => {
    if (!isMenuOpen) return

    const handlePointerDown = (e) => {
      if (navWrapRef.current && !navWrapRef.current.contains(e.target)) {
        setIsMenuOpen(false)
      }
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    const handleScroll = () => {
      setIsMenuOpen(false)
    }

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('wheel', handleScroll, { passive: true })
    window.addEventListener('touchmove', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('wheel', handleScroll)
      window.removeEventListener('touchmove', handleScroll)
    }
  }, [isMenuOpen])

  // Close dropdown automatically if user scrolls into Works toggle mode
  useEffect(() => {
    if (isWorksActive && isMenuOpen) {
      setIsMenuOpen(false)
    }
  }, [isWorksActive, isMenuOpen])

  // Morph pill content between Menu and Floating Collage / Index (StrictMode-safe)
  useLayoutEffect(() => {
    const menuEl = menuLayerRef.current
    const worksEl = worksLayerRef.current
    if (!menuEl || !worksEl) return

    if (prevWorksActiveRef.current === isWorksActive) {
      gsap.killTweensOf([menuEl, worksEl])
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

    prevWorksActiveRef.current = isWorksActive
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

  // Cutout animation for Menu <-> Close label (StrictMode-safe)
  useLayoutEffect(() => {
    const menuLabel = menuLabelRef.current
    const closeLabel = closeLabelRef.current
    if (!menuLabel || !closeLabel) return

    if (prevMenuOpenRef.current === isMenuOpen) {
      gsap.killTweensOf([menuLabel, closeLabel])
      gsap.set(menuLabel, { yPercent: isMenuOpen ? -115 : 0 })
      gsap.set(closeLabel, { yPercent: isMenuOpen ? 0 : 115 })
      return
    }

    prevMenuOpenRef.current = isMenuOpen
    const outEl = isMenuOpen ? menuLabel : closeLabel
    const inEl = isMenuOpen ? closeLabel : menuLabel
    const awwwardsEase = gsap.parseEase('0.76, 0, 0.24, 1')

    gsap.killTweensOf([menuLabel, closeLabel])
    gsap.set(inEl, { yPercent: 115 })

    const tl = gsap.timeline()
    tl.to(
      outEl,
      {
        yPercent: -115,
        duration: 0.5,
        ease: awwwardsEase,
      },
      0
    ).to(
      inEl,
      {
        yPercent: 0,
        duration: 0.5,
        ease: awwwardsEase,
      },
      0
    )

    return () => tl.kill()
  }, [isMenuOpen])

  // Dropdown open/close animation (height morph behind pill — zero clipPath flicker)
  useLayoutEffect(() => {
    const dropdown = dropdownRef.current
    if (!dropdown) return

    if (!isMenuOpen && dropdown.style.display === 'none') {
      gsap.set(dropdown, { display: 'none', height: 48, opacity: 0 })
      return
    }

    const awwwardsEase = gsap.parseEase('0.76, 0, 0.24, 1')
    const itemEnterEase = gsap.parseEase('0.215, 0.61, 0.355, 1')
    const items = dropdown.querySelectorAll('.menu-reveal-item')
    gsap.killTweensOf([dropdown, items])

    if (isMenuOpen) {
      gsap.set(dropdown, { display: 'block', height: 'auto', opacity: 1 })
      const targetHeight = dropdown.scrollHeight

      gsap.fromTo(
        dropdown,
        { height: 48, opacity: 0 },
        {
          height: targetHeight,
          opacity: 1,
          duration: 0.75,
          ease: awwwardsEase,
          onComplete: () => {
            gsap.set(dropdown, { height: 'auto' })
          },
        }
      )
      gsap.fromTo(
        items,
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 0.65,
          stagger: 0.045,
          delay: 0.35,
          ease: itemEnterEase,
        }
      )
    } else {
      const currentHeight = dropdown.offsetHeight
      gsap.set(dropdown, { height: currentHeight })

      gsap.to(items, {
        yPercent: -115,
        duration: 0.42,
        ease: awwwardsEase,
      })

      const closeTl = gsap.timeline({
        onComplete: () => {
          gsap.set(dropdown, { display: 'none' })
        },
      })

      closeTl
        .to(
          dropdown,
          {
            height: 48,
            duration: 0.75,
            delay: 0.28,
            ease: awwwardsEase,
          },
          0
        )
        .to(
          dropdown,
          {
            opacity: 0,
            duration: 0.22,
            ease: 'power2.out',
          },
          0.82
        )
    }
  }, [isMenuOpen])

  const handleNavigate = (target) => {
    setIsMenuOpen(false)
    const el = document.querySelector(target)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <>
      {/* Top Hero Header (Location + Socials — hidden on mobile, visible on md+) */}
      <header className="relative hidden md:flex w-full px-6 md:px-10 pt-5 md:pt-7 items-center justify-between select-none z-20">
        <div className="text-[12px] md:text-[13px] font-bold tracking-tight uppercase text-[var(--text-main)] transition-colors duration-500">
          BERLIN
        </div>

        <div className="text-[12px] md:text-[13px] font-bold tracking-tight uppercase whitespace-nowrap">
          {HEADER_SOCIALS.map((item, idx) => (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--text-main)] hover:text-[var(--text-muted)] transition-colors duration-200"
            >
              {idx > 0 ? ' ' : ''}
              {item.label}
            </a>
          ))}
        </div>
      </header>

      {/* Fixed Center Morphing Pill + Expandable Dropdown Card */}
      <div
        ref={navWrapRef}
        className="fixed top-4 md:top-5 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center select-none"
      >
        {/* Expandable Dropdown Card Background (tight spacing, no outline, 22px gap below pill) */}
        <div
          ref={dropdownRef}
          style={{ display: 'none' }}
          className="w-[250px] bg-[var(--dropdown-bg)] text-[var(--dropdown-text)] rounded-[22px] overflow-hidden pt-[64px] pb-4 px-4 origin-top will-change-[height,opacity] transition-colors duration-500"
        >
          {/* Section 1: Menu */}
          <div className="overflow-hidden mb-1.5">
            <div className="menu-reveal-item text-[10px] font-semibold opacity-50 will-change-transform">
              Menu
            </div>
          </div>
          <ul className="space-y-0.5">
            {MENU_ITEMS.map((item) => (
              <li key={item.label} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => handleNavigate(item.target)}
                  className="menu-reveal-item w-full text-left text-[16px] font-bold tracking-[-0.02em] leading-[1.18] text-[var(--dropdown-text)] hover:opacity-45 transition-opacity duration-200 cursor-pointer will-change-transform"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>

          {/* Divider */}
          <div className="overflow-hidden my-3">
            <div className="menu-reveal-item border-t border-[var(--dropdown-border)] will-change-transform" />
          </div>

          {/* Section 2: Other */}
          <div className="overflow-hidden mb-1.5">
            <div className="menu-reveal-item text-[10px] font-semibold opacity-50 will-change-transform">
              Other
            </div>
          </div>
          <ul className="space-y-0.5">
            {OTHER_ITEMS.map((item) => (
              <li key={item.label} className="overflow-hidden">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsMenuOpen(false)}
                  className="menu-reveal-item block text-[12px] font-semibold leading-[1.3] text-[var(--dropdown-text)] hover:opacity-45 transition-opacity duration-200 will-change-transform"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Section 3: Social media */}
          <div className="overflow-hidden mt-4 mb-1.5">
            <div className="menu-reveal-item text-[10px] font-semibold opacity-50 will-change-transform">
              Social media
            </div>
          </div>
          <ul className="space-y-0.5">
            {SOCIAL_ITEMS.map((item) => (
              <li key={item.label} className="overflow-hidden">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsMenuOpen(false)}
                  className="menu-reveal-item block text-[12px] font-semibold leading-[1.3] text-[var(--dropdown-text)] hover:opacity-45 transition-opacity duration-200 will-change-transform"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Mobile-only Location inside Open Menu */}
          <div className="md:hidden mt-4 pt-3 border-t border-[var(--dropdown-border)]">
            <div className="overflow-hidden mb-1">
              <div className="menu-reveal-item text-[10px] font-semibold opacity-50 will-change-transform">
                Location
              </div>
            </div>
            <div className="overflow-hidden">
              <div className="menu-reveal-item text-[12px] font-bold uppercase tracking-tight text-[var(--dropdown-text)] will-change-transform">
                BERLIN
              </div>
            </div>
          </div>
        </div>

        {/* Fixed-Size Pill (switches to black inside white dropdown when open in dark mode) */}
        <nav
          aria-label="Primary navigation"
          className={`absolute top-1.5 w-[238px] h-[36px] rounded-full overflow-hidden transition-colors duration-500 ${
            isDark && isMenuOpen
              ? 'bg-[#000000] text-white'
              : 'bg-[var(--pill-bg)] text-[var(--pill-text)]'
          }`}
        >
          {/* Default Menu / Close State */}
          <div
            ref={menuLayerRef}
            className="absolute inset-0 flex items-center justify-between pl-3 pr-1.5 will-change-transform"
          >
            <button
              type="button"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="relative h-[20px] w-[66px] overflow-hidden text-[12px] md:text-[13px] font-medium cursor-pointer"
            >
              <span
                ref={menuLabelRef}
                className="absolute inset-0 flex items-center gap-1.5 will-change-transform"
              >
                <DotsSixVertical
                  size={15}
                  weight="bold"
                  className="opacity-70 shrink-0"
                />
                <span>Menu</span>
              </span>
              <span
                ref={closeLabelRef}
                className="absolute inset-0 flex items-center gap-1.5 will-change-transform"
              >
                <X size={14} weight="bold" className="opacity-85 shrink-0" />
                <span>Close</span>
              </span>
            </button>

            <button
              type="button"
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-pressed={isDark}
              onClick={onToggleTheme}
              className="flex items-center justify-center opacity-90 hover:opacity-100 cursor-pointer px-1 transition-transform duration-300 hover:rotate-12"
            >
              {isDark ? (
                <Sun size={14} weight="regular" />
              ) : (
                <Moon size={14} weight="regular" />
              )}
            </button>

            <div
              className={`text-[11px] md:text-[12px] font-medium px-2.5 py-0.5 rounded-full tabular-nums transition-colors duration-500 ${
                isDark && isMenuOpen
                  ? 'bg-white/15 text-white'
                  : 'bg-[var(--pill-badge)] text-[var(--pill-text)]'
              }`}
            >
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
                  ? 'bg-[var(--pill-badge)] text-[var(--pill-text)]'
                  : 'text-[var(--pill-muted)] hover:text-[var(--pill-text)]'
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
                  ? 'bg-[var(--pill-badge)] text-[var(--pill-text)]'
                  : 'text-[var(--pill-muted)] hover:text-[var(--pill-text)]'
              }`}
            >
              <ListBullets size={13} weight="regular" />
              <span>Index</span>
            </button>
          </div>
        </nav>
      </div>
    </>
  )
}
