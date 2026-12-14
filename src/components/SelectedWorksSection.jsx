import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  DEFAULT_CAPTION,
  PROJECTS,
  buildSpherePoints,
  wrapLines,
} from '../data/projects'

export default function SelectedWorksSection({
  sectionRef,
  viewMode = 'collage',
  onModalChange,
}) {
  const stageRef = useRef(null)
  const cardRefs = useRef([])
  const headingLineRef = useRef(null)
  const indexHeaderRef = useRef(null)
  const modalBackdropRef = useRef(null)
  const modalImgWrapRef = useRef(null)
  const modalCursorRef = useRef(null)
  const dragDistanceRef = useRef(0)
  const originRectRef = useRef(null)
  const clickPosRef = useRef({ x: 0, y: 0 })

  const [hoveredId, setHoveredId] = useState(null)
  const [selectedProject, setSelectedProject] = useState(null)
  const [isCursorOnModalImg, setIsCursorOnModalImg] = useState(true)
  const hoveredRef = useRef(null)
  const selectedRef = useRef(null)
  const scatterRef = useRef({ value: 0 })

  const [captionSlots, setCaptionSlots] = useState({
    prev: null,
    current: DEFAULT_CAPTION,
  })
  const prevCaptionRef = useRef(null)
  const currentCaptionRef = useRef(null)

  useEffect(() => {
    hoveredRef.current = hoveredId

    const activeId = selectedProject?.id ?? hoveredId
    const timer = setTimeout(() => {
      const activeProj = PROJECTS.find((p) => p.id === activeId)
      const nextCaption = activeProj
        ? {
            key: `project-${activeProj.id}`,
            title: `${activeProj.title} — ${activeProj.year}`,
            body: activeProj.overview,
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
  }, [hoveredId, selectedProject])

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
      dragDistanceRef.current = 0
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
      dragDistanceRef.current += Math.hypot(dx, dy)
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
        const isSelected = selectedRef.current === proj.id
        const scatter = scatterRef.current.value

        // Gentle outward scatter when a project opens in center (not too far)
        const radialBoost = 1 + scatter * 0.45
        const finalX = screenX * radialBoost
        const finalY = screenY * radialBoost

        const scale =
          (0.38 + depthCurve * 1.02) *
          (1 - scatter * 0.15) *
          (0.6 + 0.4 * entrance.progress)

        const baseOpacity = 0.36 + depthCurve * 0.64
        const opacity = isSelected ? 0 : baseOpacity * Math.pow(Math.max(0, 1 - scatter), 0.75)
        const zIndex = Math.round(10 + depthNorm * 50)

        gsap.set(el, {
          x: finalX,
          y: finalY,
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

  // Scatter surrounding globe cards outward with visible fade, and notify parent to lock scroll
  useEffect(() => {
    selectedRef.current = selectedProject?.id ?? null
    onModalChange?.(Boolean(selectedProject))
    gsap.to(scatterRef.current, {
      value: selectedProject ? 1 : 0,
      duration: selectedProject ? 0.48 : 0.45,
      ease: selectedProject ? 'power3.out' : gsap.parseEase('0.16, 1, 0.3, 1'),
    })
  }, [selectedProject, onModalChange])

  // Centered Project Modal: FLIP zoom from clicked card rect + floating "Overview" / "Close" cursor + Escape close
  useLayoutEffect(() => {
    if (!selectedProject) return

    const imgWrap = modalImgWrapRef.current
    const cursorEl = modalCursorRef.current
    const enterEase = gsap.parseEase('0.16, 1, 0.3, 1')

    if (imgWrap) {
      const origin = originRectRef.current
      const target = imgWrap.getBoundingClientRect()

      if (origin && target.width > 0) {
        const fromX =
          origin.left + origin.width / 2 - (target.left + target.width / 2)
        const fromY =
          origin.top + origin.height / 2 - (target.top + target.height / 2)
        const fromScale = origin.width / target.width

        gsap.fromTo(
          imgWrap,
          { x: fromX, y: fromY, scale: fromScale, opacity: 1 },
          { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.72, ease: enterEase }
        )
      } else {
        gsap.fromTo(
          imgWrap,
          { opacity: 0, scale: 0.45 },
          { opacity: 1, scale: 1, duration: 0.72, ease: enterEase }
        )
      }
    }

    if (!cursorEl) {
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setSelectedProject(null)
      }
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }

    const pos = {
      targetX: clickPosRef.current.x + 14,
      targetY: clickPosRef.current.y + 16,
      curX: clickPosRef.current.x + 14,
      curY: clickPosRef.current.y + 16,
    }

    gsap.set(cursorEl, { x: pos.curX, y: pos.curY, force3D: true })

    const updateCursor = (_, deltaTime) => {
      const dt = Math.min(0.05, deltaTime / 1000)
      // Frame-rate independent buttery exponential glide
      const alpha = 1 - Math.exp(-8.5 * dt)
      pos.curX += (pos.targetX - pos.curX) * alpha
      pos.curY += (pos.targetY - pos.curY) * alpha
      gsap.set(cursorEl, { x: pos.curX, y: pos.curY, force3D: true })
    }

    const handleMouseMove = (e) => {
      pos.targetX = e.clientX + 14
      pos.targetY = e.clientY + 16
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedProject(null)
      }
    }

    gsap.ticker.add(updateCursor)
    window.addEventListener('pointermove', handleMouseMove, { passive: true })
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      gsap.ticker.remove(updateCursor)
      window.removeEventListener('pointermove', handleMouseMove)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedProject])

  const handleCardClick = (project, e) => {
    if (dragDistanceRef.current > 6) return
    originRectRef.current = e.currentTarget.getBoundingClientRect()
    clickPosRef.current = { x: e.clientX, y: e.clientY }
    setIsCursorOnModalImg(true)
    setSelectedProject(project)
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Selected Works"
      className="relative min-h-dvh w-full bg-[var(--bg-page)] text-[var(--text-main)] px-6 md:px-10 py-6 md:py-8 flex flex-col justify-between overflow-hidden transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      {/* Top Bar: Left on mobile, Right on desktop */}
      <div className="relative w-full flex items-center justify-start md:justify-end min-h-[40px] pt-12 md:pt-0 z-20 shrink-0">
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
                onClick={(e) => handleCardClick(project, e)}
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
                  className="w-full h-full object-cover select-none bg-[var(--card-placeholder)]"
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
                onClick={(e) => {
                  if (window.innerWidth < 768) {
                    setHoveredId(project.id)
                    return
                  }
                  originRectRef.current = e.currentTarget.getBoundingClientRect()
                  clickPosRef.current = { x: e.clientX, y: e.clientY }
                  setIsCursorOnModalImg(true)
                  setSelectedProject(project)
                }}
                className="group relative aspect-[4/3.6] overflow-hidden bg-[var(--card-placeholder)] cursor-pointer"
              >
                <img
                  src={project.src}
                  alt={project.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover select-none"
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

      {/* Centered Project Lightbox Modal (constrained to empty center space so it never overlaps headings/text) */}
      {selectedProject && (
        <div
          ref={modalBackdropRef}
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          onClick={() => setSelectedProject(null)}
          onMouseEnter={() => setIsCursorOnModalImg(false)}
          className={`${
            viewMode === 'collage' ? 'absolute inset-0' : 'fixed inset-0'
          } z-[60] bg-transparent pt-28 pb-28 px-6 flex items-center justify-center cursor-pointer select-none`}
        >
          <div
            ref={modalImgWrapRef}
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={(e) => {
              e.stopPropagation()
              setIsCursorOnModalImg(true)
            }}
            onMouseLeave={() => setIsCursorOnModalImg(false)}
            className="relative h-[46dvh] md:h-[60dvh] max-w-[76vw] md:max-w-[390px] aspect-[3/4] overflow-hidden bg-[var(--card-placeholder)]"
          >
            <img
              src={selectedProject.src}
              alt={selectedProject.title}
              draggable={false}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Floating Cursor Text (desktop only — hidden on mobile/touch) */}
          <div
            ref={modalCursorRef}
            aria-hidden="true"
            className={`hidden md:block fixed top-0 left-0 pointer-events-none z-[70] text-[12px] font-bold tracking-tight transition-colors duration-150 ${
              isCursorOnModalImg ? 'text-white' : 'text-[var(--text-main)]'
            }`}
          >
            {isCursorOnModalImg ? 'View Live' : 'Close'}
          </div>
        </div>
      )}
    </section>
  )
}
