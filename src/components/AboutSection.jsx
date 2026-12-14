import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import lukasDp from '../assets/lukasdp.png'

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`

// Real spring-damper physics hair shader:
// Uses 8 simulated curl-cluster spring nodes (anchor xy, physics displacement zw)
// with root-to-tip bending so outer curls sway naturally while scalp & face stay locked.
const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uTexture;
  uniform vec4 uNodes[8]; // xy = anchor UV, zw = spring-physics displacement
  uniform float uIsDark;

  void main() {
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y);

    // Protect face center around (0.65, 0.45) and neck/sweater below y > 0.58
    vec2 faceDelta = (uv - vec2(0.65, 0.46)) * vec2(1.25, 1.0);
    float faceDist = length(faceDelta);
    float faceProtect = smoothstep(0.11, 0.23, faceDist);

    // Root-to-tip bend factor: 0 near face/scalp/neck, 1 at outer curl tips
    float upperMask = 1.0 - smoothstep(0.36, 0.58, uv.y);
    float topCrown = 1.0 - smoothstep(0.24, 0.39, uv.y);
    float radialTip = smoothstep(0.12, 0.30, length((uv - vec2(0.64, 0.40)) * vec2(1.0, 1.1)));
    float hairRegion = clamp(max(topCrown * radialTip, upperMask * faceProtect), 0.0, 1.0);

    // Blend displacements from all 8 physical spring-damper curl clusters
    vec2 totalDisp = vec2(0.0);
    float weightSum = 0.0001;
    for (int i = 0; i < 8; i++) {
      vec2 anchor = uNodes[i].xy;
      vec2 disp = uNodes[i].zw;
      float d2 = dot(uv - anchor, uv - anchor);
      float w = exp(-d2 / 0.018);
      totalDisp += disp * w;
      weightSum += w;
    }
    vec2 physicsOffset = (totalDisp / weightSum) * hairRegion;

    // Sample once to isolate dark hair strands from bright skin highlights
    vec4 baseTex = texture2D(uTexture, clamp(uv, 0.0, 1.0));
    float lum = dot(baseTex.rgb, vec3(0.299, 0.587, 0.114));
    float hairStrandWeight = 1.0 - smoothstep(0.20, 0.46, lum);
    float finalWeight = mix(0.22, 1.0, hairStrandWeight);

    vec2 finalUv = clamp(uv - physicsOffset * finalWeight, 0.0, 1.0);
    vec4 finalTex = texture2D(uTexture, finalUv);

    // Strip white background matte halo from semi-transparent hair edges in Dark Mode
    if (uIsDark > 0.5 && finalTex.a > 0.0 && finalTex.a < 0.96) {
      float a = finalTex.a;
      vec3 unmatted = (finalTex.rgb - vec3(1.0 - a)) / max(a, 0.08);
      finalTex.rgb = clamp(unmatted, 0.0, 1.0);
      finalTex.a = smoothstep(0.18, 0.92, a);
    }

    gl_FragColor = finalTex;
  }
`

// 8 physical curl-cluster spring anchors around Lukas's hair silhouette
const HAIR_NODES_INIT = [
  { x: 0.46, y: 0.36, k: 26, c: 3.4, m: 1.0, phase: 0.2 }, // left mid curls
  { x: 0.49, y: 0.27, k: 24, c: 3.2, m: 1.1, phase: 0.9 }, // upper-left curls
  { x: 0.59, y: 0.21, k: 22, c: 3.0, m: 1.2, phase: 1.6 }, // top-left crown
  { x: 0.71, y: 0.20, k: 23, c: 3.1, m: 1.15, phase: 2.3 }, // top-right crown
  { x: 0.82, y: 0.25, k: 25, c: 3.3, m: 1.05, phase: 3.0 }, // upper-right curls
  { x: 0.88, y: 0.35, k: 27, c: 3.5, m: 0.95, phase: 3.8 }, // right outer curls
  { x: 0.85, y: 0.46, k: 29, c: 3.6, m: 0.9, phase: 4.5 }, // lower-right curls
  { x: 0.47, y: 0.46, k: 28, c: 3.5, m: 0.95, phase: 5.1 }, // lower-left curls
]

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export default function AboutSection() {
  const sectionRef = useRef(null)
  const portraitWrapRef = useRef(null)
  const canvasRef = useRef(null)
  const [glReady, setGlReady] = useState(false)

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

  // Real Spring-Damper Hair Physics + WebGL Renderer
  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = portraitWrapRef.current
    const section = sectionRef.current
    if (!canvas || !wrap || !section) return

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
    })
    if (!gl) return

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (!vs || !fs) return

    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return

    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    )

    const aPos = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uNodesLoc = gl.getUniformLocation(program, 'uNodes')
    const uIsDarkLoc = gl.getUniformLocation(program, 'uIsDark')

    const texture = gl.createTexture()
    let imageReady = false

    const img = new Image()
    img.src = lukasDp
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      imageReady = true
      setGlReady(true)
    }

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)

    // Spring-damper physics state for the 8 curl nodes
    const nodes = HAIR_NODES_INIT.map((n) => ({
      ...n,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
    }))
    const uniformArray = new Float32Array(8 * 4)

    // Cursor air-draft tracking
    const cursorDraft = {
      active: false,
      uvX: 0.5,
      uvY: 0.5,
      velX: 0,
      velY: 0,
      lastX: 0,
      lastY: 0,
      hasLast: false,
    }

    const handlePointerMove = (e) => {
      const rect = wrap.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      cursorDraft.active = true
      cursorDraft.uvX = (e.clientX - rect.left) / rect.width
      cursorDraft.uvY = (e.clientY - rect.top) / rect.height

      if (cursorDraft.hasLast) {
        cursorDraft.velX = Math.max(-25, Math.min(25, e.clientX - cursorDraft.lastX))
        cursorDraft.velY = Math.max(-25, Math.min(25, e.clientY - cursorDraft.lastY))
      }
      cursorDraft.lastX = e.clientX
      cursorDraft.lastY = e.clientY
      cursorDraft.hasLast = true
    }

    const handlePointerLeave = () => {
      cursorDraft.active = false
      cursorDraft.hasLast = false
    }

    section.addEventListener('pointermove', handlePointerMove, { passive: true })
    section.addEventListener('pointerleave', handlePointerLeave)

    let elapsed = 0
    const render = (_, deltaTime) => {
      if (!imageReady) return
      const dt = Math.min(0.033, deltaTime / 1000)
      elapsed += dt

      // Decay cursor velocity smoothly
      cursorDraft.velX *= 0.88
      cursorDraft.velY *= 0.88

      // Integrate Hooke's Law spring-damper physics for each curl node
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]

        // Natural aerodynamic wind gust + local turbulence
        const gustStrength =
          0.16 +
          0.11 * Math.sin(elapsed * 0.72) +
          0.06 * Math.sin(elapsed * 1.9 + n.phase)
        const eddyX =
          Math.sin(elapsed * 2.1 + n.phase * 1.3 - n.x * 4.0) * 0.09
        const eddyY =
          Math.cos(elapsed * 1.7 + n.phase * 1.7 - n.y * 5.0) * 0.05

        let forceX = gustStrength + eddyX
        let forceY = -0.02 + eddyY

        // Cursor air-draft impulse when mouse moves near a curl cluster
        if (cursorDraft.active) {
          const dist = Math.hypot(
            cursorDraft.uvX - n.x,
            cursorDraft.uvY - n.y
          )
          if (dist < 0.35) {
            const proximity = 1 - dist / 0.35
            forceX += cursorDraft.velX * 0.038 * proximity * proximity
            forceY += cursorDraft.velY * 0.038 * proximity * proximity
          }
        }

        // Hooke's Law: F = F_wind - k*x - c*v
        const ax = (forceX - n.k * n.dx - n.c * n.vx) / n.m
        const ay = (forceY - n.k * n.dy - n.c * n.vy) / n.m

        n.vx += ax * dt
        n.vy += ay * dt
        n.dx = Math.max(-0.022, Math.min(0.022, n.dx + n.vx * dt))
        n.dy = Math.max(-0.015, Math.min(0.015, n.dy + n.vy * dt))

        uniformArray[i * 4] = n.x
        uniformArray[i * 4 + 1] = n.y
        uniformArray[i * 4 + 2] = n.dx
        uniformArray[i * 4 + 3] = n.dy
      }

      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform4fv(uNodesLoc, uniformArray)
      gl.uniform1f(
        uIsDarkLoc,
        document.documentElement.dataset.theme === 'dark' ? 1.0 : 0.0
      )
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }

    gsap.ticker.add(render)

    return () => {
      gsap.ticker.remove(render)
      ro.disconnect()
      section.removeEventListener('pointermove', handlePointerMove)
      section.removeEventListener('pointerleave', handlePointerLeave)
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      aria-label="About Lukas Fischer"
      className="relative min-h-screen w-full bg-[var(--bg-page)] text-[var(--text-main)] overflow-hidden flex items-end transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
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

        {/* Center: Cutout Portrait anchored to bottom with Spring-Physics Hair */}
        <div className="self-end flex justify-center order-last md:order-none pointer-events-none">
          <div ref={portraitWrapRef} className="relative">
            <img
              src={lukasDp}
              alt="Lukas Fischer"
              draggable={false}
              className={`h-[58vh] md:h-[85vh] w-auto object-contain object-bottom select-none transition-opacity duration-300 ${
                glReady ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none"
            />
          </div>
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
