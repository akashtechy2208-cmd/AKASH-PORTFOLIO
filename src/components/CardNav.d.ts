import type {
  AnchorHTMLAttributes,
  ComponentType,
  CSSProperties,
  ElementType,
  MouseEvent,
  ReactNode,
} from 'react'

export type CardNavItem = {
  label: string
  description?: string
  bgColor?: string
  textColor?: string
  links: Array<{
    label: string
    href?: string
    ariaLabel?: string
  }>
}

export type CardNavProps = {
  items?: CardNavItem[]
  logo?: string | ReactNode
  logoAlt?: string
  logoHref?: string
  cta?: {
    label: string
    href?: string
    onClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void
  }
  theme?: 'dark' | 'light'
  surface?: 'glass' | 'solid'
  openOn?: 'click' | 'hover'
  cardEffect?: 'rise' | 'unfold' | 'fade'
  stagger?: number
  bounce?: number
  speed?: number
  cardHeight?: number
  maxWidth?: number
  accentColor?: string
  menuLabel?: boolean
  intro?: boolean
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  linkComponent?: ElementType<AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string }>
  onLinkClick?: (link: CardNavItem['links'][number], item: CardNavItem, event: MouseEvent) => void
  ariaLabel?: string
  className?: string
  style?: CSSProperties
}

declare const CardNav: ComponentType<CardNavProps>

export default CardNav
