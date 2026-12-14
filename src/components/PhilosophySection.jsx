import lukasPhoto from '../assets/lukasphoto.png'

export default function PhilosophySection() {
  return (
    <section
      aria-label="Design philosophy and bio"
      className="min-h-screen w-full bg-[#0121B1] text-white px-6 md:px-10 py-10 md:py-12 flex flex-col justify-between"
    >
      {/* Top Large Heading (46px on desktop) */}
      <div className="max-w-[780px]">
        <h2 className="text-[28px] sm:text-[36px] md:text-[46px] font-bold uppercase leading-[1.02] tracking-[-0.02em] text-white">
          DESIGN IS MORE THAN
          <br />
          WHAT YOU SEE. IT&apos;S WHAT
          <br />
          YOU FEEL.
        </h2>
      </div>

      {/* Bottom 2-Column Content */}
      <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-stretch">
        {/* Left: Portrait Photo */}
        <div className="w-full overflow-hidden">
          <img
            src={lukasPhoto}
            alt="Lukas Fischer"
            draggable={false}
            className="w-full aspect-[16/11] object-cover object-top select-none"
          />
        </div>

        {/* Right: Bio Paragraphs + LUKAS FISCHER® */}
        <div className="flex flex-col justify-between gap-10">
          <div className="max-w-[390px] space-y-5 text-[13px] md:text-[14px] font-semibold leading-[1.35] text-white/95">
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

          <div className="text-[26px] md:text-[32px] font-bold uppercase leading-[0.98] tracking-[-0.02em] text-white">
            LUKAS
            <br />
            FISCHER®
          </div>
        </div>
      </div>
    </section>
  )
}
