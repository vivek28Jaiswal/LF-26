import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'

const SUBPATH_1 =
  'M1251.45 274.15C1153.43 284.29 1064.51 285.07 987.026 270.51C922.026 258.81 854.946 228.39 804.246 235.15C739.506 241.13 711.686 287.41 666.706 285.59C608.466 352.41 567.126 368.01 557.506 318.61C548.406 273.63 578.566 197.19 609.766 130.37C645.386 52.8899 685.426 -4.8301 703.366 6.0899C717.146 12.8499 699.466 63.0299 674.246 115.55C640.186 187.05 589.746 266.35 550.746 283.51C444.146 330.57 358.346 327.97 212.746 313.15C129.546 304.83 28.1461 296.25 4.74609 335.25'

const SUBPATH_2 =
  'M666.706 285.59C722.866 292.09 749.126 337.33 747.306 379.71C746.006 418.19 717.406 453.55 684.126 447.57C655.266 441.85 664.626 388.29 682.826 327.71C708.566 242.69 756.926 135.83 776.946 122.31'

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

function getProfileForPoint(x, y, isSubpath2) {
  if (isSubpath2) {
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

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

export default function SignatureCollage() {
  const stageRef = useRef(null)
  const cameraRef = useRef(null)

  const items = useMemo(() => {
    if (typeof document === 'undefined') return []

    const svgNS = 'http://www.w3.org/2000/svg'
    const p1 = document.createElementNS(svgNS, 'path')
    const p2 = document.createElementNS(svgNS, 'path')
    p1.setAttribute('d', SUBPATH_1)
    p2.setAttribute('d', SUBPATH_2)

    const len1 = p1.getTotalLength()
    const len2 = p2.getTotalLength()
    const totalLen = len1 + len2

    const count1 = Math.round((len1 / totalLen) * IMAGE_COUNT)
    const count2 = IMAGE_COUNT - count1

    const rand = seededRandom(202614)
    const points = []

    const samplePath = (
      pathEl,
      len,
      count,
      isSubpath2,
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
          isSubpath2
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

    samplePath(p1, len1, count1, false, 0, true)
    samplePath(p2, len2, count2, true, count1, false)

    return points
  }, [])

  useEffect(() => {
    if (!items.length || !cameraRef.current) return

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.signature-card')
      const camera = cameraRef.current
      if (!cards.length || !camera) return

      // Start camera focused on the opening left tail of the signature
      let camX = items[0].leftPct
      let camY = items[0].topPct
      const drawDuration = 3.2
      const totalCameraDuration = 4.2
      const tracker = { progress: 0 }

      // Initial camera pose
      const initScale = 1.95
      gsap.set(camera, {
        scale: initScale,
        xPercent: (50 - camX) * initScale * 0.85,
        yPercent: (50 - camY) * initScale * 0.85,
        force3D: true,
      })

      // 1. Sequentially reveal images along the signature curve
      gsap.fromTo(
        cards,
        {
          autoAlpha: 0,
          scale: 0.35,
          xPercent: -50,
          yPercent: -50,
          y: 12,
          rotation: (i) => items[i].rotation - 10,
        },
        {
          autoAlpha: 1,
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

      // 2. Smooth Steadicam-style camera follow along the active draw point,
      //    then pull back smoothly to reveal the full signature
      gsap.to(tracker, {
        progress: 1,
        duration: totalCameraDuration,
        ease: 'none',
        onUpdate: () => {
          const drawP = Math.min(
            1,
            tracker.progress / (drawDuration / totalCameraDuration)
          )
          const exactIdx = drawP * (items.length - 1)
          const i0 = Math.floor(exactIdx)
          const i1 = Math.min(items.length - 1, i0 + 1)
          const frac = exactIdx - i0

          const targetX =
            items[i0].leftPct + (items[i1].leftPct - items[i0].leftPct) * frac
          const targetY =
            items[i0].topPct + (items[i1].topPct - items[i0].topPct) * frac

          // Smooth exponential follow so subpath transitions glide without snapping
          camX += (targetX - camX) * 0.085
          camY += (targetY - camY) * 0.085

          // Pull back to full view during the final phase (0.72 -> 1.0)
          const pullBack = smoothstep(0.72, 1, tracker.progress)
          const currentScale = initScale - (initScale - 1) * pullBack
          const followWeight = (1 - pullBack) * 0.85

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
  }, [items])

  return (
    <div
      ref={stageRef}
      className="w-full flex-1 flex items-center justify-center px-6 md:px-14 overflow-hidden"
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
            className="signature-card absolute object-cover select-none bg-[#0121B1]/5 opacity-0 will-change-transform"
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
