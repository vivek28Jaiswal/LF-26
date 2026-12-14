import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import {
  VIEWBOX_HEIGHT,
  VIEWBOX_WIDTH,
  buildSignatureData,
  smootherstep,
} from '../data/signature'

export default function SignatureCollage({ onComplete }) {
  const stageRef = useRef(null)
  const cameraRef = useRef(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const { items, cameraRail } = useMemo(() => buildSignatureData(), [])

  useEffect(() => {
    if (!items.length || !cameraRail.length || !cameraRef.current) return

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.signature-card')
      const camera = cameraRef.current
      if (!cards.length || !camera) return

      let camX = cameraRail[0].x
      let camY = cameraRail[0].y
      const drawDuration = 3.4
      const totalCameraDuration = 4.9
      const tracker = { progress: 0 }
      const initScale = 2.65

      gsap.set(camera, {
        scale: initScale,
        xPercent: (50 - camX) * initScale * 0.95,
        yPercent: (50 - camY) * initScale * 0.95,
        force3D: true,
      })

      gsap.fromTo(
        cards,
        {
          opacity: 0,
          scale: 0.35,
          xPercent: -50,
          yPercent: -50,
          y: 12,
          rotation: (i) => items[i].rotation - 10,
        },
        {
          opacity: 1,
          scale: 1,
          xPercent: -50,
          yPercent: -50,
          y: 0,
          rotation: (i) => items[i].rotation,
          duration: 0.55,
          ease: 'power3.out',
          stagger: {
            amount: drawDuration,
            from: 'start',
            ease: 'none',
          },
        }
      )

      gsap.to(tracker, {
        progress: 1,
        duration: totalCameraDuration,
        ease: 'none',
        onComplete: () => {
          onCompleteRef.current?.()
        },
        onUpdate: () => {
          const drawP = Math.min(
            1,
            tracker.progress / (drawDuration / totalCameraDuration)
          )
          const exactIdx = drawP * (cameraRail.length - 1)
          const i0 = Math.floor(exactIdx)
          const i1 = Math.min(cameraRail.length - 1, i0 + 1)
          const frac = exactIdx - i0

          const strokeX =
            cameraRail[i0].x + (cameraRail[i1].x - cameraRail[i0].x) * frac
          const strokeY =
            cameraRail[i0].y + (cameraRail[i1].y - cameraRail[i0].y) * frac

          const pullBack = smootherstep(0.62, 1, tracker.progress)
          const blendedTargetX = strokeX + (50 - strokeX) * pullBack
          const blendedTargetY = strokeY + (50 - strokeY) * pullBack

          const followLerp = 0.085 - pullBack * 0.025
          camX += (blendedTargetX - camX) * followLerp
          camY += (blendedTargetY - camY) * followLerp

          const currentScale = initScale - (initScale - 1) * pullBack
          const followWeight = (1 - pullBack * 0.9) * 0.95

          gsap.set(camera, {
            scale: currentScale,
            xPercent: (50 - camX) * currentScale * followWeight,
            yPercent: (50 - camY) * currentScale * followWeight,
            force3D: true,
          })
        },
      })
    }, stageRef)

    return () => ctx.revert()
  }, [items, cameraRail])

  return (
    <div
      ref={stageRef}
      className="absolute inset-0 flex items-center justify-center px-6 md:px-14 overflow-hidden pointer-events-none z-0"
    >
      <div
        ref={cameraRef}
        className="relative w-full max-w-[1140px] will-change-transform origin-center"
        style={{ aspectRatio: `${VIEWBOX_WIDTH} / ${VIEWBOX_HEIGHT}` }}
        aria-label="Lukas Fisher signature image collage"
      >
        {items.map((item) => (
          <img
            key={item.id}
            src={item.src}
            alt=""
            loading="eager"
            decoding="async"
            draggable={false}
            className="signature-card absolute object-cover select-none bg-transparent opacity-0"
            style={{
              left: `${item.leftPct}%`,
              top: `${item.topPct}%`,
              width: `${item.widthPct}%`,
              aspectRatio: item.aspectRatio,
              zIndex: item.zIndex,
            }}
          />
        ))}
      </div>
    </div>
  )
}
