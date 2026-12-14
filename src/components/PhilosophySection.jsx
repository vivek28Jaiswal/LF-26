import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import lukasPhoto from '../assets/lukasphoto.png'

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`

// LookbookHoverEffects Variation 1:
// Card color overtakes the image's shadows before its highlights,
// organically tracing the photograph's silhouette and jagged details.
const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uTexture;
  uniform float uProgress;
  uniform vec2 uResolution;
  uniform vec2 uImageResolution;
  uniform vec3 uCardColor;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    // Match CSS "object-cover object-top"
    float containerAspect = uResolution.x / max(1.0, uResolution.y);
    float imageAspect = uImageResolution.x / max(1.0, uImageResolution.y);

    vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
    if (containerAspect > imageAspect) {
      float scaleY = imageAspect / containerAspect;
      uv.y = uv.y * scaleY;
    } else {
      float scaleX = containerAspect / imageAspect;
      uv.x = (uv.x - 0.5) * scaleX + 0.5;
    }

    // First sample to read character luminance & contours
    vec2 baseUv = (uv - 0.5) / (1.0 + uProgress * 0.04) + 0.5;
    vec4 baseTex = texture2D(uTexture, clamp(baseUv, 0.0, 1.0));
    float baseLum = dot(baseTex.rgb, vec3(0.299, 0.587, 0.114));

    // Character-driven UV morph: contours warp organically based on luminance & flow noise
    float n1 = noise(baseUv * 6.0 + uProgress * 1.4);
    float n2 = noise(baseUv * 12.0 - uProgress * 1.2);
    float morphStrength = sin(uProgress * 3.14159265) * 0.055;
    vec2 morphOffset = vec2(
      (baseLum - 0.5) * 0.8 + (n1 - 0.5),
      (0.5 - baseLum) * 0.8 + (n2 - 0.5)
    ) * morphStrength;

    vec2 morphedUv = clamp(baseUv + morphOffset, 0.0, 1.0);
    vec4 tex = texture2D(uTexture, morphedUv);
    float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

    // Pure shadow-first silhouette dissolve (no linear wipe):
    // Shadows (hair, eyes, folds) are overtaken before highlights
    float jagged = (noise(morphedUv * 32.0) - 0.5) * 0.14;
    float threshold = mix(-0.18, 1.18, uProgress);
    float mask = 1.0 - smoothstep(threshold - 0.025, threshold + 0.025, lum + jagged);

    vec3 finalColor = mix(tex.rgb, uCardColor, mask);
    gl_FragColor = vec4(finalColor, 1.0);
  }
`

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

export default function PhilosophySection({ isDark = false }) {
  const sectionRef = useRef(null)
  const photoCardRef = useRef(null)
  const canvasRef = useRef(null)
  const progressRef = useRef({ value: 0 })
  const hoverTlRef = useRef(null)
  const isDarkRef = useRef(isDark)

  useEffect(() => {
    isDarkRef.current = isDark
  }, [isDark])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    let hasAnimated = false
    const ctx = gsap.context(() => {
      const enterEase = gsap.parseEase('0.22, 1, 0.36, 1')
      const headingLines = gsap.utils.toArray('.phil-heading-line')
      const nameLines = gsap.utils.toArray('.phil-name-line')

      gsap.set([...headingLines, ...nameLines], { yPercent: 110 })

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          if (!entry?.isIntersecting || hasAnimated) return
          hasAnimated = true
          observer.disconnect()

          if (headingLines.length) {
            gsap.to(headingLines, {
              yPercent: 0,
              duration: 0.85,
              stagger: 0.08,
              ease: enterEase,
            })
          }

          if (nameLines.length) {
            gsap.to(nameLines, {
              yPercent: 0,
              duration: 0.82,
              stagger: 0.08,
              delay: 0.18,
              ease: enterEase,
            })
          }
        },
        { threshold: 0.35 }
      )

      observer.observe(section)
      gsap.set('.lookbook-line', { yPercent: 115 })

      return () => observer.disconnect()
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  // WebGL Variation 1 Renderer
  useEffect(() => {
    const canvas = canvasRef.current
    const container = photoCardRef.current
    if (!canvas || !container) return

    const gl = canvas.getContext('webgl', { alpha: false, antialias: true })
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

    const uProgress = gl.getUniformLocation(program, 'uProgress')
    const uResolution = gl.getUniformLocation(program, 'uResolution')
    const uImageResolution = gl.getUniformLocation(program, 'uImageResolution')
    const uCardColor = gl.getUniformLocation(program, 'uCardColor')

    // Card color: crisp white (#FFFFFF) on hover takeover
    gl.uniform3f(uCardColor, 1.0, 1.0, 1.0)

    const texture = gl.createTexture()
    let imageReady = false
    let imgWidth = 1
    let imgHeight = 1

    const img = new Image()
    img.src = lukasPhoto
    img.onload = () => {
      imgWidth = img.naturalWidth || 1
      imgHeight = img.naturalHeight || 1
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      imageReady = true
    }

    const resize = () => {
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)

    const render = () => {
      if (!imageReady) return
      if (isDarkRef.current) {
        gl.uniform3f(uCardColor, 0.004, 0.129, 0.694) // #0121B1 in dark/navy mode
      } else {
        gl.uniform3f(uCardColor, 1.0, 1.0, 1.0) // #FFFFFF in light mode
      }
      gl.uniform1f(uProgress, progressRef.current.value)
      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.uniform2f(uImageResolution, imgWidth, imgHeight)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }

    gsap.ticker.add(render)

    return () => {
      gsap.ticker.remove(render)
      ro.disconnect()
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  const handlePhotoEnter = () => {
    const card = photoCardRef.current
    if (!card) return

    hoverTlRef.current?.kill()
    const lines = card.querySelectorAll('.lookbook-line')
    const enterEase = gsap.parseEase('0.22, 1, 0.36, 1')

    const tl = gsap.timeline()
    hoverTlRef.current = tl

    tl.to(
      progressRef.current,
      {
        value: 1,
        duration: 1.15,
        ease: 'power3.inOut',
      },
      0
    ).fromTo(
      lines,
      { yPercent: 115 },
      {
        yPercent: 0,
        duration: 0.9,
        stagger: 0.075,
        ease: enterEase,
      },
      0.38
    )
  }

  const handlePhotoLeave = () => {
    const card = photoCardRef.current
    if (!card) return

    hoverTlRef.current?.kill()
    const lines = card.querySelectorAll('.lookbook-line')
    const exitEase = gsap.parseEase('0.65, 0, 0.35, 1')

    const tl = gsap.timeline()
    hoverTlRef.current = tl

    tl.to(
      lines,
      {
        yPercent: -115,
        duration: 0.48,
        stagger: 0.03,
        ease: exitEase,
      },
      0
    ).to(
      progressRef.current,
      {
        value: 0,
        duration: 1.0,
        ease: 'power3.inOut',
        onComplete: () => {
          gsap.set(lines, { yPercent: 115 })
        },
      },
      0.12
    )
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Design philosophy and bio"
      className={`min-h-screen w-full px-6 md:px-10 py-10 md:py-12 flex flex-col justify-between transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isDark ? 'bg-[#FFFFFF] text-[#0121B1]' : 'bg-[#0121B1] text-white'
      }`}
    >
      {/* Top Large Heading (46px on desktop) with per-line cutout mask */}
      <div className="max-w-[780px]">
        <h2 className="text-[28px] sm:text-[36px] md:text-[46px] font-bold uppercase leading-[1.05] tracking-[-0.02em]">
          <span className="block overflow-hidden">
            <span className="phil-heading-line block will-change-transform">
              DESIGN IS MORE THAN
            </span>
          </span>
          <span className="block overflow-hidden">
            <span className="phil-heading-line block will-change-transform">
              WHAT YOU SEE. IT&apos;S WHAT
            </span>
          </span>
          <span className="block overflow-hidden">
            <span className="phil-heading-line block will-change-transform">
              YOU FEEL.
            </span>
          </span>
        </h2>
      </div>

      {/* Bottom 2-Column Content */}
      <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-stretch">
        {/* Left: Portrait Photo with WebGL Variation 1 Shadow-First Shader */}
        <div
          ref={photoCardRef}
          onMouseEnter={handlePhotoEnter}
          onMouseLeave={handlePhotoLeave}
          className="relative w-full aspect-[16/11] overflow-hidden cursor-pointer select-none"
        >
          {/* Fallback image beneath WebGL canvas */}
          <img
            src={lukasPhoto}
            alt="Lukas Fischer"
            draggable={false}
            className="w-full h-full object-cover object-top"
          />

          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full block pointer-events-none"
          />

          {/* Lookbook Editorial Card Content (Light mode: white card + blue text; Navy mode: blue card + white text) */}
          <div
            className={`absolute inset-0 p-6 md:p-8 flex flex-col justify-between pointer-events-none transition-colors duration-500 ${
              isDark ? 'text-white' : 'text-[#0121B1]'
            }`}
          >
            {/* Top-Left: Look + Giant 26 */}
            <div>
              <div className="overflow-hidden">
                <span className="lookbook-line block text-[12px] md:text-[13px] font-bold tracking-[-0.01em] will-change-transform">
                  Portfolio
                </span>
              </div>
              <div className="overflow-hidden mt-1">
                <span className="lookbook-line block text-[72px] md:text-[96px] font-bold leading-[0.88] tracking-[-0.04em] tabular-nums will-change-transform">
                  26
                </span>
              </div>
            </div>

            {/* Bottom-Left: Name + Role only */}
            <div className="text-[13px] md:text-[14px] font-bold leading-[1.3] tracking-[-0.01em]">
              <div className="overflow-hidden">
                <div className="lookbook-line will-change-transform">
                  Lukas Fischer®
                </div>
              </div>
              <div className="overflow-hidden">
                <div className="lookbook-line will-change-transform">
                  Independent Digital Designer
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Bio Paragraphs + LUKAS FISCHER® */}
        <div className="flex flex-col justify-between gap-10">
          <div
            className={`max-w-[390px] space-y-5 text-[13px] md:text-[14px] font-semibold leading-[1.35] transition-colors duration-500 ${
              isDark ? 'text-[#0121B1]/90' : 'text-white/95'
            }`}
          >
            <p>
              an independent digital designer based in Berlin, Germany. I work
              at the intersection of design, technology and creativity, crafting
              distinctive digital experiences with purpose and personality.
            </p>
            <p>
              With 4+ years of experience, I&apos;ve collaborated with 20+
              brands across 5+ countries, bringing ambitious ideas to life
              through thoughtful design and meaningful digital experiences.
            </p>
          </div>

          <div className="text-[26px] md:text-[32px] font-bold uppercase leading-[1.02] tracking-[-0.02em]">
            <span className="block overflow-hidden">
              <span className="phil-name-line block will-change-transform">
                LUKAS
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="phil-name-line block will-change-transform">
                FISCHER®
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
