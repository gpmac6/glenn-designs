import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Magnetic } from './Magnetic'
import { cn } from '../lib/cn'

type Variant = 'primary' | 'ghost'

const base =
  'group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full font-medium tracking-[-0.01em] transition-[color,box-shadow,background-color] duration-500 ease-[var(--ease-out-expo)] select-none'
const size = 'h-12 px-[1.1rem] text-[0.92rem] xs:h-13 xs:px-5 xs:text-[0.95rem] sm:px-7 sm:text-[0.98rem]'
const variants: Record<Variant, string> = {
  primary:
    'bg-signal text-white shadow-[0_0_0_1px_rgb(125_179_255/0.4),0_12px_40px_-10px_rgb(59_140_255/0.7)] hover:shadow-[0_0_0_1px_rgb(125_179_255/0.7),0_18px_60px_-10px_rgb(59_140_255/0.9)]',
  ghost:
    'text-frost shadow-[inset_0_0_0_1px_rgb(185_195_211/0.28)] hover:shadow-[inset_0_0_0_1px_rgb(237_242_250/0.7)]',
}

/** Fill wipes up from below on hover; label swaps with a vertical roll. */
function Inner({ children, variant }: { children: ReactNode; variant: Variant }) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          'absolute inset-0 translate-y-[101%] rounded-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0',
          variant === 'primary' ? 'bg-[#5aa0ff]' : 'bg-frost/[0.07]',
        )}
      />
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden
          className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0"
        >
          {children}
        </span>
      </span>
    </>
  )
}

export function ButtonLink({
  variant = 'primary',
  className,
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant }) {
  return (
    <Magnetic>
      <a className={cn(base, size, variants[variant], className)} {...rest}>
        <Inner variant={variant}>{children}</Inner>
      </a>
    </Magnetic>
  )
}

export function Button({
  variant = 'primary',
  className,
  children,
  magnetic = true,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; magnetic?: boolean }) {
  const el = (
    <button className={cn(base, size, variants[variant], 'disabled:opacity-50', className)} {...rest}>
      <Inner variant={variant}>{children}</Inner>
    </button>
  )
  return magnetic ? <Magnetic>{el}</Magnetic> : el
}
