import type {
  ForwardRefExoticComponent,
  HTMLAttributes,
  ReactNode,
  RefAttributes,
} from 'react'

export interface CardSwapHandle {
  next: () => void
  prev: () => void
}

export interface CardSwapCardProps extends HTMLAttributes<HTMLDivElement> {
  customClass?: string
}

export interface CardSwapItem {
  title?: string
  image?: string
  alt?: string
  icon?: ReactNode
}

export interface CardSwapProps {
  items?: CardSwapItem[]
  width?: number
  height?: number
  cardDistance?: number
  verticalDistance?: number
  depth?: number
  skewAmount?: number
  visibleCards?: number
  delay?: number
  autoplay?: boolean
  pauseOnHover?: boolean
  draggable?: boolean
  speed?: number
  bounce?: number
  parallax?: number
  hoverSpread?: number
  dim?: number
  cardRadius?: number
  intro?: boolean
  theme?: 'dark' | 'light'
  ariaLabel?: string
  onCardClick?: (index: number) => void
  onChange?: (index: number) => void
  className?: string
  children?: ReactNode
}

export const Card: ForwardRefExoticComponent<
  CardSwapCardProps & RefAttributes<HTMLDivElement>
>

declare const CardSwap: ForwardRefExoticComponent<
  CardSwapProps & RefAttributes<CardSwapHandle>
>

export default CardSwap
