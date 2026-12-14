const INSTAGRAM_URL = 'https://www.instagram.com/vivekvisualss'

export const MENU_ITEMS = [
  { label: 'Home', target: '#hero' },
  { label: 'About', target: '#about' },
  { label: 'Philosophy', target: '#philosophy' },
  { label: 'Selected Works', target: '#works' },
]

export const OTHER_ITEMS = [
  { label: 'Contact', href: INSTAGRAM_URL },
  { label: 'Imprint', href: INSTAGRAM_URL },
  { label: 'Privacy Policy', href: INSTAGRAM_URL },
]

export const SOCIAL_ITEMS = [
  { label: 'Instagram', href: INSTAGRAM_URL },
  { label: 'X', href: INSTAGRAM_URL },
  { label: 'Behance', href: INSTAGRAM_URL },
]

export const HEADER_SOCIALS = [
  { id: 'insta', label: 'INSTA,', href: INSTAGRAM_URL },
  { id: 'x', label: 'X,', href: INSTAGRAM_URL },
  { id: 'behance', label: 'BEHANCE', href: INSTAGRAM_URL },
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
