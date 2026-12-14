import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import lukasDp from '../assets/lukasdp.png'

export default function AboutSection() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    let hasAnimated = false
    const ctx = gsap.context(() => {
      const enterEase = gsap.parseEase('0.22, 1, 0.36, 1')
      const lines = gsap.utils.toArray('.about-cutout-line')

      gsap.set(lines, { yPercent: 110 })

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          if (!entry?.isIntersecting || hasAnimated) return
          hasAnimated = true
          observer.disconnect()

          if (lines.length) {
            gsap.to(lines, {
              yPercent: 0,
              duration: 0.82,
              stagger: 0.05,
              ease: enterEase,
            })
          }
        },
        { threshold: 0.35 }
      )

      observer.observe(section)

      return () => observer.disconnect()
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      aria-label="About Lukas Fischer"
      className="relative min-h-screen w-full bg-[#FFFFFF] text-[#0121B1] overflow-hidden flex items-end"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-14 pt-24 md:pt-0 min-h-screen grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-8 md:gap-10">
        {/* Left: Philosophy / Intro (Right-aligned like reference) */}
        <div className="md:justify-self-end text-left md:text-right self-center md:-mt-28 max-w-[320px]">
          <h2 className="text-[13px] md:text-[14px] font-bold uppercase leading-[1.2] tracking-[-0.01em]">
            <span className="block overflow-hidden">
              <span className="about-cutout-line block will-change-transform">
                CREATING DIGITAL EXPERIENCES WITH
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="about-cutout-line block will-change-transform">
                CLARITY, CHARACTER AND PURPOSE.
              </span>
            </span>
          </h2>
          <p className="mt-3 text-[13px] md:text-[14px] font-bold leading-[1.25] tracking-[-0.01em]">
            <span className="block overflow-hidden">
              <span className="about-cutout-line block will-change-transform">
                I collaborate with ambitious brands to
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="about-cutout-line block will-change-transform">
                create distinctive digital experiences
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="about-cutout-line block will-change-transform">
                through design and technology.
              </span>
            </span>
          </p>
        </div>

        {/* Center: Cutout Portrait anchored to bottom */}
        <div className="self-end flex justify-center order-last md:order-none pointer-events-none">
          <img
            src={lukasDp}
            alt="Lukas Fischer"
            draggable={false}
            className="h-[58vh] md:h-[85vh] w-auto object-contain object-bottom select-none"
          />
        </div>

        {/* Right: Name & Role (Left-aligned) */}
        <div className="md:justify-self-start text-left self-center md:mt-6 max-w-[340px]">
          <h2 className="text-[13px] md:text-[14px] font-bold uppercase leading-[1.2] tracking-[-0.01em]">
            <span className="block overflow-hidden">
              <span className="about-cutout-line block will-change-transform">
                LUKAS FISCHER®
              </span>
            </span>
          </h2>
          <p className="mt-3 text-[13px] md:text-[14px] font-bold leading-[1.25] tracking-[-0.01em]">
            <span className="block overflow-hidden">
              <span className="about-cutout-line block will-change-transform">
                Independent Digital Designer &amp; Art Director
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="about-cutout-line block will-change-transform">
                Berlin, Germany
              </span>
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
