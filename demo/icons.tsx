import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const Icon = ({ children, ...props }: IconProps) => (
  <svg
    width={15}
    height={15}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    {children}
  </svg>
)

export const Bold = (props: IconProps) => (
  <Icon {...props}>
    <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7z" />
    <path d="M7 12h7a3.5 3.5 0 0 1 0 7H7z" />
  </Icon>
)

export const Italic = (props: IconProps) => (
  <Icon {...props}>
    <path d="M15 5h-5M14 19H9M13 5l-3 14" />
  </Icon>
)

export const Underline = (props: IconProps) => (
  <Icon {...props}>
    <path d="M7 5v7a5 5 0 0 0 10 0V5M5 20h14" />
  </Icon>
)

export const Strike = (props: IconProps) => (
  <Icon {...props}>
    <path d="M5 12h14M8 7a3 3 0 0 1 3-2h2a3 3 0 0 1 3 3M9 16a3 3 0 0 0 3 2h1a3 3 0 0 0 3-3" />
  </Icon>
)

export const Code = (props: IconProps) => (
  <Icon {...props}>
    <path d="m9 8-4 4 4 4M15 8l4 4-4 4" />
  </Icon>
)

export const BulletList = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="5" cy="7" r="1" />
    <circle cx="5" cy="12" r="1" />
    <circle cx="5" cy="17" r="1" />
    <path d="M9 7h11M9 12h11M9 17h11" />
  </Icon>
)

export const OrderedList = (props: IconProps) => (
  <Icon {...props}>
    <path d="M9 7h11M9 12h11M9 17h11" />
    <path d="M4 5h1v4M3.5 9h2M3.5 13.5c0-.6.5-1 1-1s1 .4 1 1-.4.8-1 1.4l-1 .6h2" />
  </Icon>
)

export const Link = (props: IconProps) => (
  <Icon {...props}>
    <path d="M10 13a4 4 0 0 0 5.7 0l2-2a4 4 0 0 0-5.7-5.7L11 6.3" />
    <path d="M14 11a4 4 0 0 0-5.7 0l-2 2A4 4 0 0 0 12 18.7l1-1" />
  </Icon>
)

export const Rule = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 12h16M7 7h10M7 17h10" opacity={0.9} />
  </Icon>
)

export const Picture = (props: IconProps) => (
  <Icon {...props}>
    <rect x="3.5" y="5" width="17" height="14" rx="1.5" />
    <circle cx="8.5" cy="10" r="1.3" />
    <path d="m4.5 17.5 4.8-4.8 3.4 3.4 2.6-2.6 4.2 4.2" />
  </Icon>
)

export const AlignLeft = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 6h16M4 11h10M4 16h13M4 21h7" />
  </Icon>
)

export const AlignCenter = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 6h16M7 11h10M5.5 16h13M8.5 21h7" />
  </Icon>
)

export const AlignRight = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 6h16M10 11h10M7 16h13M13 21h7" />
  </Icon>
)

export const Eraser = (props: IconProps) => (
  <Icon {...props}>
    <path d="M6 15 13 8a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3l-5 5H9z" />
    <path d="M10 20h10" />
  </Icon>
)

export const Undo = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 9h10a4 4 0 0 1 0 8H9" />
    <path d="m7 5-3 4 3 4" />
  </Icon>
)
