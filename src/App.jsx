import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Navbar from './components/Navbar'
import SignatureCollage from './components/SignatureCollage'
import FooterBar from './components/FooterBar'
import AboutSection from './components/AboutSection'
import PhilosophySection from './components/PhilosophySection'
import SelectedWorksSection from './components/SelectedWorksSection'

gsap.registerPlugin(ScrollTrigger)

function App() {
  const worksRef = useRef(null)
  const lenisRef = useRef(null)
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.localStorage.getItem('lf-theme') === 'dark'
  })
  const [isHeroLocked, setIsHeroLocked] = useState(true)
  const isHeroLockedRef = useRef(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isWorksActive, setIsWorksActive] = useState(false)
  const [viewMode, setViewMode] = useState('collage')
  const isScrollLocked = isHeroLocked || isModalOpen

  useEffect(() => {
    isHeroLockedRef.current = isHeroLocked
  }, [isHeroLocked])

  useEffect(() => {
    const mode = isDark ? 'dark' : 'light'
    document.documentElement.dataset.theme = mode
    window.localStorage.setItem('lf-theme', mode)
  }, [isDark])

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0

    const lenis = new Lenis({
      lerp: 0.065,
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.5,
    })
    lenisRef.current = lenis
    lenis.scrollTo(0, { immediate: true, force: true })
    lenis.stop()

    requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      lenis.scrollTo(0, { immediate: true, force: true })
    })

    lenis.on('scroll', ScrollTrigger.update)

    const updateLenis = (time) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(updateLenis)
    gsap.ticker.lagSmoothing(0)

    const trigger = worksRef.current
      ? ScrollTrigger.create({
          trigger: worksRef.current,
          start: 'top 35%',
          end: 'bottom 35%',
          onEnter: () => {
            if (!isHeroLockedRef.current) setIsWorksActive(true)
          },
          onLeave: () => setIsWorksActive(false),
          onEnterBack: () => {
            if (!isHeroLockedRef.current) setIsWorksActive(true)
          },
          onLeaveBack: () => setIsWorksActive(false),
        })
      : null

    const handleLoad = () => {
      window.scrollTo(0, 0)
      lenis.scrollTo(0, { immediate: true, force: true })
      ScrollTrigger.refresh()
    }
    const handleBeforeUnload = () => {
      window.scrollTo(0, 0)
    }
    const handlePageShow = (e) => {
      if (e.persisted) {
        window.scrollTo(0, 0)
        lenis.scrollTo(0, { immediate: true, force: true })
      }
    }

    window.addEventListener('load', handleLoad)
    window.addEventListener('beforeunload', handleBeforeUnload)
    window.addEventListener('pageshow', handlePageShow)

    return () => {
      window.removeEventListener('load', handleLoad)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      window.removeEventListener('pageshow', handlePageShow)
      trigger?.kill()
      gsap.ticker.remove(updateLenis)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Lock/unlock scroll via Lenis + input events (Hero intro or Project modal open) without toggling overflow
  useEffect(() => {
    if (!isScrollLocked) {
      lenisRef.current?.start()
      ScrollTrigger.refresh()
      return
    }

    lenisRef.current?.stop()

    const preventScroll = (e) => {
      e.preventDefault()
    }

    const scrollKeys = new Set([
      'Space',
      'ArrowDown',
      'ArrowUp',
      'PageDown',
      'PageUp',
      'Home',
      'End',
    ])
    const preventKeyScroll = (e) => {
      if (scrollKeys.has(e.code)) {
        e.preventDefault()
      }
    }

    window.addEventListener('wheel', preventScroll, { passive: false })
    window.addEventListener('touchmove', preventScroll, { passive: false })
    window.addEventListener('keydown', preventKeyScroll)

    return () => {
      window.removeEventListener('wheel', preventScroll)
      window.removeEventListener('touchmove', preventScroll)
      window.removeEventListener('keydown', preventKeyScroll)
    }
  }, [isScrollLocked])

  return (
    <div className="w-full bg-[var(--bg-page)] text-[var(--text-main)] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
      <section
        id="hero"
        className="relative h-dvh w-full flex flex-col justify-between overflow-hidden"
      >
        <Navbar
          isWorksActive={isWorksActive}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />
        <SignatureCollage onComplete={() => setIsHeroLocked(false)} />
        <FooterBar />
      </section>
      <div id="about">
        <AboutSection />
      </div>
      <div id="philosophy">
        <PhilosophySection isDark={isDark} />
      </div>
      <div id="works">
        <SelectedWorksSection
          sectionRef={worksRef}
          viewMode={viewMode}
          onModalChange={setIsModalOpen}
        />
      </div>
    </div>
  )
}

export default App
