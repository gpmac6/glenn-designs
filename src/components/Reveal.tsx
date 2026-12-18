import { motion, useReducedMotion } from 'motion/react'
import { Fragment, type ReactNode } from 'react'

type Tag = 'h2' | 'h3' | 'p' | 'div'

/**
 * Headings (string children) rise word-by-word out of a mask.
 * Anything else eases in once when it enters the viewport.
 */
export function Reveal({
  as = 'div',
  children,
  className,
  delay = 0,
  id,
}: {
  as?: Tag
  children: ReactNode
  className?: string
  delay?: number
  id?: string
}) {
  const reduced = useReducedMotion()
  const isHeading = (as === 'h2' || as === 'h3') && typeof children === 'string'

  if (isHeading) {
    const Tag = motion[as]
    const words = (children as string).split(' ')
    return (
      <Tag
        id={id}
        className={className}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={{ staggerChildren: 0.045, delayChildren: delay }}
      >
        {words.map((w, i) => (
          <Fragment key={i}>
          <span className="inline-block overflow-hidden pb-[0.1em] align-top">
            <motion.span
              className="inline-block"
              variants={
                reduced
                  ? { hidden: {}, show: {} }
                  : { hidden: { y: '108%' }, show: { y: 0, transition: { duration: 0.95, ease: [0.16, 1, 0.3, 1] } } }
              }
            >
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 && ' '}
          </Fragment>
        ))}
      </Tag>
    )
  }

  const Tag = motion[as]
  return (
    <Tag
      id={id}
      className={className}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Tag>
  )
}
