import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'

// Split at the exact (666.706, 285.59) junction so the signature draws in true "lf" handwriting order:
// 1) PATH_L (reversed: left tail -> tall loop -> junction)
// 2) PATH_F_LOOP (junction -> bottom loop -> upper-right stem)
// 3) PATH_F_TAIL (reversed: junction -> right sweep tail)
const PATH_L =
  'M666.706 285.59C608.466 352.41 567.126 368.01 557.506 318.61C548.406 273.63 578.566 197.19 609.766 130.37C645.386 52.8899 685.426 -4.8301 703.366 6.0899C717.146 12.8499 699.466 63.0299 674.246 115.55C640.186 187.05 589.746 266.35 550.746 283.51C444.146 330.57 358.346 327.97 212.746 313.15C129.546 304.83 28.1461 296.25 4.74609 335.25'

const PATH_F_LOOP =
  'M666.706 285.59C722.866 292.09 749.126 337.33 747.306 379.71C746.006 418.19 717.406 453.55 684.126 447.57C655.266 441.85 664.626 388.29 682.826 327.71C708.566 242.69 756.926 135.83 776.946 122.31'

const PATH_F_TAIL =
  'M1251.45 274.15C1153.43 284.29 1064.51 285.07 987.026 270.51C922.026 258.81 854.946 228.39 804.246 235.15C739.506 241.13 711.686 287.41 666.706 285.59'

const VIEWBOX_WIDTH = 1257
const VIEWBOX_HEIGHT = 453
const IMAGE_COUNT = 280

const ASPECT_RATIOS = ['1 / 1', '4 / 3', '3 / 4', '5 / 4', '16 / 11']

function seededRandom(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function gaussian(x, center, width) {
  const d = (x - center) / width
  return Math.exp(-(d * d))
}

function getProfileForPoint(x, y, isFLoop) {
  if (isFLoop) {
    const stemFade = y < 220 ? Math.max(0.38, (y - 90) / 140) : 1
    const loopAccent = y > 290 && y < 380 && x < 720 ? 1.25 : 1
    return {
      minSize: 16 * stemFade,
      maxSize: 36 * stemFade * loopAccent,
      spread: 8 * stemFade,
    }
  }

  if (y < 235 && x > 540 && x < 730) {
    const tipFade = Math.max(0.45, (y + 10) / 240)
    return {
      minSize: 15 * tipFade,
      maxSize: 34 * tipFade,
      spread: 7,
    }
  }

  const leftCluster = gaussian(x, 285, 145)
  const rightCluster = gaussian(x, 925, 140)
  const clusterStrength = Math.max(leftCluster, rightCluster)

  const leftTail = x < 90 ? Math.max(0.28, x / 90) : 1
  const rightTail = x > 1120 ? Math.max(0.25, (1260 - x) / 140) : 1
  const tailFactor = Math.min(leftTail, rightTail)

  const minSize = (14 + clusterStrength * 18) * tailFactor
  const maxSize = (28 + clusterStrength * 42) * tailFactor
  const spread = (6 + clusterStrength * 16) * tailFactor

  return { minSize, maxSize, spread }
}

function smootherstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * t * (t * (t * 6 - 15) + 10)
}

// Pre-smooth camera rail so subpath transitions (e.g. f-loop tip -> f-tail junction) never snap
function buildCameraRail(items, radius = 14) {
  return items.map((_, i) => {
    let sumX = 0
    let sumY = 0
    let weightSum = 0

    const start = Math.max(0, i - radius)
    const end = Math.min(items.length - 1, i + radius)

    for (let j = start; j <= end; j++) {
      const w = 1 - Math.abs(j - i) / (radius + 1)
      sumX += items[j].leftPct * w
      sumY += items[j].topPct * w
      weightSum += w
    }

    return {
      x: sumX / weightSum,
      y: sumY / weightSum,
    }
  })
}

export default function SignatureCollage({ onComplete }) {
  const stageRef = useRef(null)
  const cameraRef = useRef(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const { items, cameraRail } = useMemo(() => {
    if (typeof document === 'undefined') return { items: [], cameraRail: [] }

    const svgNS = 'http://www.w3.org/2000/svg'
    const pL = document.createElementNS(svgNS, 'path')
    const pFLoop = document.createElementNS(svgNS, 'path')
    const pFTail = document.createElementNS(svgNS, 'path')

    pL.setAttribute('d', PATH_L)
    pFLoop.setAttribute('d', PATH_F_LOOP)
    pFTail.setAttribute('d', PATH_F_TAIL)

    const lenL = pL.getTotalLength()
    const lenFLoop = pFLoop.getTotalLength()
    const lenFTail = pFTail.getTotalLength()
    const totalLen = lenL + lenFLoop + lenFTail

    const countL = Math.round((lenL / totalLen) * IMAGE_COUNT)
    const countFLoop = Math.round((lenFLoop / totalLen) * IMAGE_COUNT)
    const countFTail = IMAGE_COUNT - countL - countFLoop

    const rand = seededRandom(202614)
    const points = []

    const samplePath = (
      pathEl,
      len,
      count,
      isFLoop,
      startIndex,
      reverse
    ) => {
      for (let i = 0; i < count; i++) {
        const rawT = count > 1 ? i / (count - 1) : 0
        const baseT = reverse ? 1 - rawT : rawT
        const jitterT = (rand() - 0.5) * (0.6 / count)
        const t = Math.min(1, Math.max(0, baseT + jitterT))
        const pt = pathEl.getPointAtLength(t * len)

        const { minSize, maxSize, spread } = getProfileForPoint(
          pt.x,
          pt.y,
          isFLoop
        )

        const sizeBias = Math.pow(rand(), 1.15)
        const width = minSize + sizeBias * (maxSize - minSize)

        const angle = rand() * Math.PI * 2
        const dist = rand() * spread
        const x = pt.x + Math.cos(angle) * dist
        const y = pt.y + Math.sin(angle) * dist

        const rotation = (rand() - 0.5) * 28
        const aspectRatio =
          ASPECT_RATIOS[Math.floor(rand() * ASPECT_RATIOS.length)]

        const zIndex = Math.floor(rand() * 40) + 1
        const idx = startIndex + i

        points.push({
          id: idx,
          leftPct: (x / VIEWBOX_WIDTH) * 100,
          topPct: (y / VIEWBOX_HEIGHT) * 100,
          widthPct: (width / VIEWBOX_WIDTH) * 100,
          rotation,
          aspectRatio,
          zIndex,
          src: `https://picsum.photos/seed/lf-collage-${idx + 1}/200/200`,
        })
      }
    }

    samplePath(pL, lenL, countL, false, 0, true)
    samplePath(pFLoop, lenFLoop, countFLoop, true, countL, false)
    samplePath(pFTail, lenFTail, countFTail, false, countL + countFLoop, true)

    return {
      items: points,
      cameraRail: buildCameraRail(points, 16),
    }
  }, [])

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
            className="signature-card absolute object-cover select-none bg-[#0121B1]/5 opacity-0"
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
