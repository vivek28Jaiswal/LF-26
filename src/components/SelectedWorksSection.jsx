const PROJECTS = [
  {
    id: 1,
    title: 'KINETIC FORM',
    category: 'Art Direction & Motion',
    year: '2026',
    left: '51%',
    top: '18%',
    width: '12%',
    aspect: '3 / 4',
    z: 10,
    src: 'https://picsum.photos/seed/sw-project-1/320/420',
  },
  {
    id: 2,
    title: 'SOLARIS ARCHIVE',
    category: 'Digital Experience',
    year: '2026',
    left: '34%',
    top: '27%',
    width: '10.5%',
    aspect: '3 / 4',
    z: 12,
    src: 'https://picsum.photos/seed/sw-project-2/320/420',
  },
  {
    id: 3,
    title: 'ATELIER VERA',
    category: 'Brand Identity & Web',
    year: '2025',
    left: '68%',
    top: '23%',
    width: '11%',
    aspect: '3 / 4',
    z: 14,
    src: 'https://picsum.photos/seed/sw-project-3/320/420',
  },
  {
    id: 4,
    title: 'MONOLITH STUDIO',
    category: 'Editorial Design',
    year: '2025',
    left: '21%',
    top: '48%',
    width: '11%',
    aspect: '3 / 4',
    z: 11,
    src: 'https://picsum.photos/seed/sw-project-4/320/420',
  },
  {
    id: 5,
    title: 'NOIR SILHOUETTE',
    category: 'Campaign & Web',
    year: '2025',
    left: '40%',
    top: '52%',
    width: '13%',
    aspect: '4 / 5',
    z: 16,
    src: 'https://picsum.photos/seed/sw-project-5/360/450',
  },
  {
    id: 6,
    title: 'AURORA LABS',
    category: 'Creative Direction',
    year: '2025',
    left: '54%',
    top: '39%',
    width: '9%',
    aspect: '3 / 4',
    z: 15,
    src: 'https://picsum.photos/seed/sw-project-6/280/370',
  },
  {
    id: 7,
    title: 'BERLIN CONCRETE',
    category: 'Interactive Lookbook',
    year: '2024',
    left: '74%',
    top: '44%',
    width: '9.5%',
    aspect: '3 / 4',
    z: 9,
    src: 'https://picsum.photos/seed/sw-project-7/280/370',
  },
  {
    id: 8,
    title: 'NORDIC OBJECTS',
    category: 'E-Commerce & System',
    year: '2024',
    left: '69%',
    top: '54%',
    width: '12%',
    aspect: '3 / 4',
    z: 18,
    src: 'https://picsum.photos/seed/sw-project-8/340/450',
  },
  {
    id: 9,
    title: 'SILENT STUDY',
    category: 'Visual Identity',
    year: '2024',
    left: '36%',
    top: '77%',
    width: '10.5%',
    aspect: '3 / 4',
    z: 13,
    src: 'https://picsum.photos/seed/sw-project-9/300/400',
  },
  {
    id: 10,
    title: 'PACE & FORM',
    category: 'Motion & Web',
    year: '2024',
    left: '53%',
    top: '81%',
    width: '9%',
    aspect: '3 / 4',
    z: 12,
    src: 'https://picsum.photos/seed/sw-project-10/280/370',
  },
  {
    id: 11,
    title: 'DENIM ARCHIVE',
    category: 'Art Direction',
    year: '2023',
    left: '65%',
    top: '76%',
    width: '10.5%',
    aspect: '3 / 4',
    z: 15,
    src: 'https://picsum.photos/seed/sw-project-11/300/400',
  },
]

export default function SelectedWorksSection({
  sectionRef,
  viewMode = 'collage',
}) {
  return (
    <section
      ref={sectionRef}
      aria-label="Selected Works"
      className="relative min-h-screen w-full bg-[#FFFFFF] text-[#0121B1] px-6 md:px-10 py-6 md:py-8 flex flex-col justify-between overflow-hidden"
    >
      {/* Top Bar: Right Heading (center pill is fixed in Navbar) */}
      <div className="relative w-full flex items-center justify-end min-h-[40px] z-20">
        <h2 className="text-[20px] sm:text-[24px] md:text-[28px] font-bold uppercase tracking-[-0.02em] text-[#0121B1]">
          SELECTED WORKS
        </h2>
      </div>

      {/* Center Content: Floating Collage or Index */}
      {viewMode === 'collage' ? (
        <div className="w-full flex-1 flex items-center justify-center py-8">
          <div className="relative w-full max-w-[780px] aspect-[4/3]">
            {PROJECTS.map((project) => (
              <div
                key={project.id}
                className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform duration-300 hover:scale-105 hover:z-30"
                style={{
                  left: project.left,
                  top: project.top,
                  width: project.width,
                  aspectRatio: project.aspect,
                  zIndex: project.z,
                }}
              >
                <img
                  src={project.src}
                  alt={project.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover select-none bg-[#0121B1]/5"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="w-full max-w-[960px] mx-auto flex-1 flex flex-col justify-center py-10">
          <ul className="divide-y divide-[#0121B1]/15 border-y border-[#0121B1]/15">
            {PROJECTS.map((project, index) => (
              <li
                key={project.id}
                className="py-3.5 flex items-center justify-between gap-4 text-[13px] md:text-[14px] font-bold tracking-[-0.01em] hover:opacity-70 transition-opacity cursor-pointer"
              >
                <span className="w-8 opacity-40 tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="flex-1 uppercase">{project.title}</span>
                <span className="hidden sm:inline font-medium opacity-75">
                  {project.category}
                </span>
                <span className="tabular-nums">{project.year}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Bottom-Left Caption */}
      <div className="max-w-[360px] z-20">
        <p className="text-[12px] md:text-[13px] font-bold leading-[1.3] tracking-[-0.01em] text-[#0121B1]">
          A few projects that stand out, each reflecting my approach to design
          and creativity. From bold ideas to thoughtful details, every project
          has its own story to tell.
        </p>
      </div>
    </section>
  )
}
