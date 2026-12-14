export const MENU_ITEMS = [
  { label: 'Home', target: '#hero' },
  { label: 'About', target: '#about' },
  { label: 'Philosophy', target: '#philosophy' },
  { label: 'Selected Works', target: '#works' },
]

export const OTHER_ITEMS = [
  { label: 'Contact', href: 'mailto:hello@lukasfischer.de' },
  { label: 'Imprint', href: '#imprint' },
  { label: 'Privacy Policy', href: '#privacy' },
]

export const SOCIAL_ITEMS = [
  { label: 'Instagram', href: '#insta' },
  { label: 'X', href: '#x' },
  { label: 'Behance', href: '#behance' },
]

export const HEADER_SOCIALS = [
  { id: 'insta', label: 'INSTA,', href: '#insta' },
  { id: 'x', label: 'X,', href: '#x' },
  { id: 'behance', label: 'BEHANCE', href: '#behance' },
]

export function getBerlinTime() {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Europe/Berlin',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}
