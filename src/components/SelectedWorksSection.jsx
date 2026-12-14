import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const DEFAULT_CAPTION = {
  key: 'default',
  title: 'SELECTED WORKS — ARCHIVE',
  body: 'A few projects that stand out, each reflecting my approach to design and creativity. Every project has its own story to tell.',
}

const PROJECTS = [
  {
    id: 1,
    title: 'KINETIC FORM',
    category: 'Art Direction & Motion',
    year: '2026',
    width: '10%',
    aspect: '3 / 4',
    overview:
      'A spatial brand and motion study exploring kinetic typography, tactile surfaces, and fluid digital rhythm.',
    src: 'https://picsum.photos/seed/sw-globe-1/320/420',
  },
  {
    id: 2,
    title: 'SOLARIS ARCHIVE',
    category: 'Digital Experience',
    year: '2026',
    width: '9%',
    aspect: '3 / 4',
    overview:
      'An interactive editorial archive pairing warm architectural photography with minimal, high-contrast navigation.',
    src: 'https://picsum.photos/seed/sw-globe-2/320/420',
  },
  {
    id: 3,
    title: 'ATELIER VERA',
    category: 'Brand Identity & Web',
    year: '2025',
    width: '10.5%',
    aspect: '3 / 4',
    overview:
      'Complete digital flagship and visual language for a contemporary Milanese fashion and object atelier.',
    src: 'https://picsum.photos/seed/sw-globe-3/320/420',
  },
  {
    id: 4,
    title: 'MONOLITH STUDIO',
    category: 'Editorial Design',
    year: '2025',
    width: '8.5%',
    aspect: '3 / 4',
    overview:
      'Brutalist grid systems and bespoke typographic pacing crafted for an independent architecture practice.',
    src: 'https://picsum.photos/seed/sw-globe-4/320/420',
  },
  {
    id: 5,
    title: 'NOIR SILHOUETTE',
    category: 'Campaign & Web',
    year: '2025',
    width: '11%',
    aspect: '4 / 5',
    overview:
      'Seasonal lookbook and interactive film experience built around stark monochrome contrast and motion.',
    src: 'https://picsum.photos/seed/sw-globe-5/340/425',
  },
  {
    id: 6,
    title: 'AURORA LABS',
    category: 'Creative Direction',
    year: '2025',
    width: '9%',
    aspect: '3 / 4',
    overview:
      'Translating complex audio-visual research into a calm, approachable web presence with subtle 3D depth.',
    src: 'https://picsum.photos/seed/sw-globe-6/320/420',
  },
  {
    id: 7,
    title: 'BERLIN CONCRETE',
    category: 'Interactive Lookbook',
    year: '2024',
    width: '9.5%',
    aspect: '3 / 4',
    overview:
      'A raw visual diary capturing industrial spaces and emerging streetwear labels across Berlin.',
    src: 'https://picsum.photos/seed/sw-globe-7/320/420',
  },
  {
    id: 8,
    title: 'NORDIC OBJECTS',
    category: 'E-Commerce & System',
    year: '2024',
    width: '10.5%',
    aspect: '3 / 4',
    overview:
      'Refined e-commerce architecture focusing on material detail, calm pacing, and effortless product discovery.',
    src: 'https://picsum.photos/seed/sw-globe-8/320/420',
  },
  {
    id: 9,
    title: 'SILENT STUDY',
    category: 'Visual Identity',
    year: '2024',
    width: '8.5%',
    aspect: '3 / 4',
    overview:
      'Identity and digital monograph celebrating minimalist sculpture, negative space, and quiet storytelling.',
    src: 'https://picsum.photos/seed/sw-globe-9/320/420',
  },
  {
    id: 10,
    title: 'PACE & FORM',
    category: 'Motion & Web',
    year: '2024',
    width: '9%',
    aspect: '3 / 4',
    overview:
      'Performance-driven editorial platform blending kinetic scroll choreography with crisp athletic imagery.',
    src: 'https://picsum.photos/seed/sw-globe-10/320/420',
  },
  {
    id: 11,
    title: 'DENIM ARCHIVE',
    category: 'Art Direction',
    year: '2023',
    width: '9.5%',
    aspect: '3 / 4',
    overview:
      'Heritage textile catalog reimagined through tactile close-ups and fluid, story-led digital chapters.',
    src: 'https://picsum.photos/seed/sw-globe-11/320/420',
  },
  {
    id: 12,
    title: 'TERRA OBJECTS',
    category: 'Product & 3D',
    year: '2025',
    width: '9%',
    aspect: '3 / 4',
    overview:
      'Interactive 3D showcase highlighting handcrafted ceramic vessels and natural pigment studies.',
    src: 'https://picsum.photos/seed/sw-globe-12/320/420',
  },
  {
    id: 13,
    title: 'MODULAR PRESS',
    category: 'Editorial System',
    year: '2024',
    width: '9.5%',
    aspect: '3 / 4',
    overview:
      'Flexible publishing system and custom reading experience designed for independent art books.',
    src: 'https://picsum.photos/seed/sw-globe-13/320/420',
  },
  {
    id: 14,
    title: 'VOID GALLERY',
    category: 'WebGL Showcase',
    year: '2025',
    width: '8.5%',
    aspect: '3 / 4',
    overview:
      'Virtual exhibition space pairing spatial sound design with curated contemporary digital art.',
    src: 'https://picsum.photos/seed/sw-globe-14/320/420',
  },
  {
    id: 15,
    title: 'STUDIO KINETIK',
    category: 'Brand & Digital',
    year: '2024',
    width: '10%',
    aspect: '4 / 5',
    overview:
      'Bold typographic identity and interactive portfolio system for a multidisciplinary motion collective.',
    src: 'https://picsum.photos/seed/sw-globe-15/340/425',
  },
  {
    id: 16,
    title: 'FORM & LIGHT',
    category: 'Photography & Web',
    year: '2023',
    width: '9%',
    aspect: '3 / 4',
    overview:
      'Atmospheric digital gallery exploring natural daylight, shadow geometry, and architectural stillness.',
    src: 'https://picsum.photos/seed/sw-globe-16/320/420',
  },
  {
    id: 17,
    title: 'ARCHIVE 09',
    category: 'Creative Direction',
    year: '2023',
    width: '8.5%',
    aspect: '3 / 4',
    overview:
      'Curated retrospective of experimental interfaces, micro-interactions, and visual systems.',
    src: 'https://picsum.photos/seed/sw-globe-17/320/420',
  },
  {
    id: 18,
    title: 'MONO TYPE',
    category: 'Typography & Motion',
    year: '2023',
    width: '9.5%',
    aspect: '3 / 4',
    overview:
      'Interactive specimen and motion playground built for a variable geometric sans-serif family.',
    src: 'https://picsum.photos/seed/sw-globe-18/320/420',
  },
]

function wrapLines(text, maxChars = 46) {
  const words = text.split(' ')
  const lines = []
  let current = ''

  for (const word of words) {
    if (!current) {
      current = word
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines.slice(0, 3)
}

function buildSpherePoints(count) {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = goldenAngle * i
    return {
      x: Math.cos(theta) * radiusAtY,
      y,
      z: Math.sin(theta) * radiusAtY,
    }
  })
}

export default function SelectedWorksSection({
  sectionRef,
  viewMode = 'collage',
}) {
  const stageRef = useRef(null)
  const cardRefs = useRef([])
  const headingLineRef = useRef(null)
  const indexHeaderRef = useRef(null)
  const [hoveredId, setHoveredId] = useState(null)
  const hoveredRef = useRef(null)

  const [captionSlots, setCaptionSlots] = useState({
    prev: null,
    current: DEFAULT_CAPTION,
  })
  const prevCaptionRef = useRef(null)
  const currentCaptionRef = useRef(null)

  useEffect(() => {
    hoveredRef.current = hoveredId

    const timer = setTimeout(() => {
      const hoveredProj = PROJECTS.find((p) => p.id === hoveredId)
      const nextCaption = hoveredProj
        ? {
            key: `project-${hoveredProj.id}`,
            title: `${hoveredProj.title} — ${hoveredProj.year}`,
            body: hoveredProj.overview,
          }
        : DEFAULT_CAPTION

      setCaptionSlots((prevState) => {
        if (prevState.current.key === nextCaption.key) return prevState
        return {
          prev: prevState.current,
          current: nextCaption,
        }
      })
    }, 35)

    return () => clearTimeout(timer)
  }, [hoveredId])

  useLayoutEffect(() => {
    const outContainer = prevCaptionRef.current
    const inContainer = currentCaptionRef.current

    const exitEase = gsap.parseEase('0.65, 0, 0.35, 1')
    const enterEase = gsap.parseEase('0.22, 1, 0.36, 1')

    const tl = gsap.timeline({
      onComplete: () => {
        setCaptionSlots((prevState) =>
          prevState.prev ? { ...prevState, prev: null } : prevState
        )
      },
    })

    if (outContainer) {
      const outLines = outContainer.querySelectorAll('.caption-line')
      gsap.killTweensOf(outLines)
      tl.fromTo(
        outLines,
        { yPercent: 0 },
        {
          yPercent: -108,
          duration: 0.45,
          stagger: 0.03,
          ease: exitEase,
        },
        0
      )
    }

    if (inContainer) {
      const inLines = inContainer.querySelectorAll('.caption-line')
      gsap.killTweensOf(inLines)
      tl.fromTo(
        inLines,
        { yPercent: 108 },
        {
          yPercent: 0,
          duration: 0.72,
          stagger: 0.045,
          ease: enterEase,
        },
        outContainer ? 0.12 : 0
      )
    }

    return () => tl.kill()
  }, [captionSlots.current.key])

  useEffect(() => {
    ScrollTrigger.refresh()
  }, [viewMode])

  useEffect(() => {
    if (viewMode !== 'collage') return
    const stage = stageRef.current
    const listenerTarget = stage?.parentElement
    if (!stage || !listenerTarget) return

    const cards = cardRefs.current.filter(Boolean)
    if (!cards.length) return

    const points3D = buildSpherePoints(PROJECTS.length)

    const entranceEase = gsap.parseEase('0.16, 1, 0.3, 1')
    const entrance = { progress: 0 }
    gsap.to(entrance, {
      progress: 1,
      duration: 1.1,
      ease: entranceEase,
    })

    const physics = {
      isDragging: false,
      hasLastPointer: false,
      lastX: 0,
      lastY: 0,
      velY: 0.14,
      velX: 0.02,
      lastMoveTime: performance.now(),
    }

    cards.forEach((el) => {
      gsap.set(el, {
        left: '50%',
        top: '50%',
        xPercent: -50,
        yPercent: -50,
        force3D: true,
      })
    })

    const handlePointerDown = (e) => {
      physics.isDragging = true
      physics.hasLastPointer = true
      physics.lastX = e.clientX
      physics.lastY = e.clientY
      physics.lastMoveTime = performance.now()
    }

    const handlePointerMove = (e) => {
      if (!physics.isDragging) return

      const now = performance.now()
      const elapsed = Math.max(0.008, (now - physics.lastMoveTime) / 1000)
      physics.lastMoveTime = now

      if (!physics.hasLastPointer) {
        physics.hasLastPointer = true
        physics.lastX = e.clientX
        physics.lastY = e.clientY
        return
      }

      const dx = e.clientX - physics.lastX
      const dy = e.clientY - physics.lastY
      physics.lastX = e.clientX
      physics.lastY = e.clientY

      // Smooth EMA velocity from actual drag speed (rad/sec) so release has real throw inertia
      const instantVelY = Math.max(-9, Math.min(9, (dx * 0.0065) / elapsed))
      const instantVelX = Math.max(-9, Math.min(9, (dy * 0.0065) / elapsed))

      physics.velY += (instantVelY - physics.velY) * 0.42
      physics.velX += (instantVelX - physics.velX) * 0.42
    }

    const handlePointerUp = () => {
      if (!physics.isDragging) return
      physics.isDragging = false
      physics.hasLastPointer = false

      // If user paused before releasing, don't carry stale impulse
      if (performance.now() - physics.lastMoveTime > 90) {
        physics.velY *= 0.25
        physics.velX *= 0.25
      }
    }

    const handlePointerLeave = () => {
      if (physics.isDragging) {
        physics.isDragging = false
        physics.hasLastPointer = false
      }
    }

    listenerTarget.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerup', handlePointerUp)
    listenerTarget.addEventListener('pointerleave', handlePointerLeave)

    const tick = (_, deltaTime) => {
      const dt = Math.min(0.05, deltaTime / 1000)
      const rect = stage.getBoundingClientRect()
      const w = rect.width || 740
      const h = rect.height || 555

      if (!physics.isDragging) {
        // Real-world exponential viscous damping: coasts smoothly for ~3s before settling
        const damping = Math.exp(-1.35 * dt)
        physics.velY *= damping
        physics.velX *= damping

        // Once nearly stopped, settle to rest (or very faint idle drift)
        if (Math.abs(physics.velY) < 0.004) physics.velY = 0
        if (Math.abs(physics.velX) < 0.004) physics.velX = 0
      }

      const dYaw = physics.velY * dt
      const dPitch = physics.velX * dt

      const cosY = Math.cos(dYaw)
      const sinY = Math.sin(dYaw)
      const cosX = Math.cos(dPitch)
      const sinX = Math.sin(dPitch)

      const radius = Math.min(w, h) * 0.43 * entrance.progress
      const fov = Math.min(w, h) * 1.08

      cards.forEach((el, i) => {
        const pt = points3D[i]
        const proj = PROJECTS[i]

        const x1 = pt.x * cosY + pt.z * sinY
        const z1 = pt.z * cosY - pt.x * sinY

        const y2 = pt.y * cosX + z1 * sinX
        const z2 = z1 * cosX - pt.y * sinX

        const len = Math.hypot(x1, y2, z2) || 1
        pt.x = x1 / len
        pt.y = y2 / len
        pt.z = z2 / len

        const worldX = pt.x * radius
        const worldY = pt.y * radius
        const worldZ = pt.z * radius

        const perspective = fov / Math.max(120, fov - worldZ)
        const screenX = worldX * perspective
        const screenY = worldY * perspective

        const depthNorm = (pt.z + 1) * 0.5
        const depthCurve = Math.pow(depthNorm, 1.35)
        const isHovered = hoveredRef.current === proj.id

        const scale =
          (0.38 + depthCurve * 1.02) *
          (isHovered ? 1.16 : 1) *
          (0.6 + 0.4 * entrance.progress)
        const opacity = isHovered ? 1 : 0.36 + depthCurve * 0.64
        const zIndex = isHovered ? 80 : Math.round(10 + depthNorm * 50)

        gsap.set(el, {
          x: screenX,
          y: screenY,
          scale,
          opacity,
          zIndex,
          xPercent: -50,
          yPercent: -50,
          force3D: true,
        })
      })
    }

    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      listenerTarget.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      listenerTarget.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [viewMode])

  const activeIndexProject =
    PROJECTS.find((p) => p.id === hoveredId) ?? PROJECTS[0]

  // Cutout reveal for "SELECTED WORKS" heading when section enters viewport
  useEffect(() => {
    const headingEl = headingLineRef.current
    const sectionEl = sectionRef?.current
    if (!headingEl || !sectionEl) return

    let hasAnimated = false
    const ctx = gsap.context(() => {
      const enterEase = gsap.parseEase('0.22, 1, 0.36, 1')
      gsap.set(headingEl, { yPercent: 110 })

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          if (!entry?.isIntersecting || hasAnimated) return
          hasAnimated = true
          observer.disconnect()

          gsap.to(headingEl, {
            yPercent: 0,
            duration: 0.85,
            ease: enterEase,
          })
        },
        { threshold: 0.3 }
      )

      observer.observe(sectionEl)

      return () => observer.disconnect()
    }, sectionEl)

    return () => ctx.revert()
  }, [sectionRef])

  // Cutout reveal for Index header (Project Name, Overview lines, Category, Year)
  useLayoutEffect(() => {
    if (viewMode !== 'index') return
    const container = indexHeaderRef.current
    if (!container) return

    const lines = container.querySelectorAll('.index-cutout-line')
    if (!lines.length) return

    const enterEase = gsap.parseEase('0.22, 1, 0.36, 1')
    gsap.killTweensOf(lines)
    const tween = gsap.fromTo(
      lines,
      { yPercent: 110 },
      {
        yPercent: 0,
        duration: 0.72,
        stagger: 0.045,
        ease: enterEase,
      }
    )

    return () => tween.kill()
  }, [viewMode, activeIndexProject.id])

  return (
    <section
      ref={sectionRef}
      aria-label="Selected Works"
      className="relative min-h-screen w-full bg-[var(--bg-page)] text-[var(--text-main)] px-6 md:px-10 py-6 md:py-8 flex flex-col justify-between overflow-hidden transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      {/* Top Bar: Right Heading (center pill is fixed in Navbar) */}
      <div className="relative w-full flex items-center justify-end min-h-[40px] z-20 shrink-0">
        <h2 className="text-[20px] sm:text-[24px] md:text-[28px] font-bold uppercase tracking-[-0.02em] text-[var(--text-main)] overflow-hidden">
          <span
            ref={headingLineRef}
            className="block will-change-transform"
          >
            SELECTED WORKS
          </span>
        </h2>
      </div>

      {/* Center Content: 3D Trackball Globe Collage or Index */}
      {viewMode === 'collage' ? (
        <div className="w-full flex-1 flex items-center justify-center py-6 cursor-grab active:cursor-grabbing select-none">
          <div
            ref={stageRef}
            className="relative w-full max-w-[740px] aspect-[4/3]"
          >
            {PROJECTS.map((project, index) => (
              <div
                key={project.id}
                ref={(el) => {
                  cardRefs.current[index] = el
                }}
                onMouseEnter={() => setHoveredId(project.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="group absolute cursor-pointer will-change-transform"
                style={{
                  width: project.width,
                  aspectRatio: project.aspect,
                }}
              >
                <img
                  src={project.src}
                  alt={project.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover select-none bg-[var(--card-placeholder)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="w-full flex-1 min-h-0 flex flex-col pt-6 md:pt-8">
          {/* Other°-style Project Header Band: Big Project Name + Aligned Overview + Category & Year */}
          <div
            ref={indexHeaderRef}
            className="w-full grid grid-cols-1 md:grid-cols-[1.2fr_1fr_auto] items-start gap-4 md:gap-8 pb-6 md:pb-8 shrink-0"
          >
            <div className="overflow-hidden">
              <h3 className="index-cutout-line text-[32px] sm:text-[42px] md:text-[52px] font-bold tracking-[-0.03em] leading-[1.02] text-[var(--text-main)] will-change-transform">
                {activeIndexProject.title}
                <sup className="text-[18px] md:text-[22px] ml-0.5 font-bold">
                  °
                </sup>
              </h3>
            </div>

            <div className="max-w-[300px] pt-1 md:pt-2">
              {wrapLines(activeIndexProject.overview, 44).map((line, i) => (
                <div key={i} className="overflow-hidden">
                  <p className="index-cutout-line text-[11px] md:text-[12px] font-semibold leading-[1.35] tracking-[-0.01em] text-[var(--text-soft)] will-change-transform">
                    {line}
                  </p>
                </div>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-4 pt-2 text-[11px] font-bold uppercase tracking-tight text-[var(--text-soft)]">
              <span className="block overflow-hidden">
                <span className="index-cutout-line block will-change-transform">
                  {activeIndexProject.category}
                </span>
              </span>
              <span className="block overflow-hidden">
                <span className="index-cutout-line block tabular-nums will-change-transform">
                  {activeIndexProject.year}
                </span>
              </span>
            </div>
          </div>

          {/* Sub-row: Selected Works (18) */}
          <div className="w-full flex items-center justify-between pb-3 shrink-0">
            <span className="text-[13px] md:text-[15px] font-bold tracking-[-0.01em] text-[var(--text-main)]">
              Selected Works
              <sup className="text-[10px] ml-0.5 opacity-70">
                ({PROJECTS.length})
              </sup>
            </span>
          </div>

          {/* 4-Column Tight Editorial Image Grid */}
          <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-1.5">
            {PROJECTS.map((project) => (
              <div
                key={project.id}
                onMouseEnter={() => setHoveredId(project.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="group relative aspect-[4/3.6] overflow-hidden bg-[var(--card-placeholder)] cursor-pointer"
              >
                <img
                  src={project.src}
                  alt={project.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover select-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom-Left Per-Line Masked Cutout Caption (Collage mode only) */}
      {viewMode === 'collage' && (
        <div className="relative w-full max-w-[360px] h-[78px] z-20">
        {captionSlots.prev && (
          <div
            key={`prev-${captionSlots.prev.key}`}
            ref={prevCaptionRef}
            className="absolute inset-x-0 top-0 pointer-events-none"
          >
            <div className="overflow-hidden mb-1">
              <div className="caption-line text-[11px] font-bold uppercase tracking-tight opacity-60 truncate will-change-transform">
                {captionSlots.prev.title}
              </div>
            </div>
            {wrapLines(captionSlots.prev.body).map((line, i) => (
              <div key={i} className="overflow-hidden">
                <div className="caption-line text-[12px] md:text-[13px] font-bold leading-[1.3] tracking-[-0.01em] text-[var(--text-main)] will-change-transform">
                  {line}
                </div>
              </div>
            ))}
          </div>
        )}

        <div
          key={`curr-${captionSlots.current.key}`}
          ref={currentCaptionRef}
          className="absolute inset-x-0 top-0"
        >
          <div className="overflow-hidden mb-1">
            <div className="caption-line text-[11px] font-bold uppercase tracking-tight opacity-60 truncate will-change-transform">
              {captionSlots.current.title}
            </div>
          </div>
          {wrapLines(captionSlots.current.body).map((line, i) => (
            <div key={i} className="overflow-hidden">
              <div className="caption-line text-[12px] md:text-[13px] font-bold leading-[1.3] tracking-[-0.01em] text-[var(--text-main)] will-change-transform">
                {line}
              </div>
            </div>
          ))}
        </div>
      </div>
      )}
    </section>
  )
}
