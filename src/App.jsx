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
  const [isHeroLocked, setIsHeroLocked] = useState(true)
  const [isWorksActive, setIsWorksActive] = useState(false)
  const [viewMode, setViewMode] = useState('collage')

  useEffect(() => {
    window.scrollTo(0, 0)

    const lenis = new Lenis()
    lenisRef.current = lenis
    lenis.stop()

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
          onEnter: () => setIsWorksActive(true),
          onLeave: () => setIsWorksActive(false),
          onEnterBack: () => setIsWorksActive(true),
          onLeaveBack: () => setIsWorksActive(false),
        })
      : null

    return () => {
      trigger?.kill()
      gsap.ticker.remove(updateLenis)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Lock/unlock both native scroll and Lenis until Hero signature animation completes
  useEffect(() => {
    if (isHeroLocked) {
      document.documentElement.style.overflow = 'hidden'
      document.body.style.overflow = 'hidden'
      lenisRef.current?.stop()
    } else {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
      lenisRef.current?.start()
      ScrollTrigger.refresh()
    }

    return () => {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
    }
  }, [isHeroLocked])

  return (
    <div className="w-full bg-[#FFFFFF] text-[#0121B1]">
      <section className="h-screen w-full flex flex-col justify-between">
        <Navbar
          isWorksActive={isWorksActive}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
        />
        <SignatureCollage onComplete={() => setIsHeroLocked(false)} />
        <FooterBar />
      </section>
      <AboutSection />
      <PhilosophySection />
      <SelectedWorksSection sectionRef={worksRef} viewMode={viewMode} />
    </div>
  )
}

export default App
