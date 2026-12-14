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
  const [isWorksActive, setIsWorksActive] = useState(false)
  const [viewMode, setViewMode] = useState('collage')

  useEffect(() => {
    const lenis = new Lenis()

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
    }
  }, [])

  return (
    <div className="w-full bg-[#FFFFFF] text-[#0121B1]">
      <section className="h-screen w-full flex flex-col justify-between">
        <Navbar
          isWorksActive={isWorksActive}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
        />
        <SignatureCollage />
        <FooterBar />
      </section>
      <AboutSection />
      <PhilosophySection />
      <SelectedWorksSection sectionRef={worksRef} viewMode={viewMode} />
    </div>
  )
}

export default App
