import lukasDp from '../assets/lukasdp.png'

export default function AboutSection() {
  return (
    <section
      aria-label="About Lukas Fischer"
      className="relative min-h-screen w-full bg-[#FFFFFF] text-[#0121B1] overflow-hidden flex items-end"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-14 pt-24 md:pt-0 min-h-screen grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-8 md:gap-10">
        {/* Left: Philosophy / Intro (Right-aligned like reference) */}
        <div className="md:justify-self-end text-left md:text-right self-center md:-mt-28 max-w-[320px]">
          <h2 className="text-[13px] md:text-[14px] font-bold uppercase leading-[1.2] tracking-[-0.01em]">
            CREATING DIGITAL EXPERIENCES WITH CLARITY, CHARACTER AND PURPOSE.
          </h2>
          <p className="mt-3 text-[13px] md:text-[14px] font-bold leading-[1.25] tracking-[-0.01em]">
            I collaborate with ambitious brands to create distinctive digital
            experiences through design and technology.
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
            LUKAS FISCHER®
          </h2>
          <p className="mt-3 text-[13px] md:text-[14px] font-bold leading-[1.25] tracking-[-0.01em]">
            Independent Digital Designer &amp; Art Director
            <br />
            Berlin, Germany
          </p>
        </div>
      </div>
    </section>
  )
}
