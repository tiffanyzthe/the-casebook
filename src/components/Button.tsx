// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cx } from '../lib/cx'
import s from './Button.module.css'

export type ButtonVariant = 'ink' | 'outline' | 'link' | 'quiet'

interface Common {
  variant?: ButtonVariant
  size?: 'm' | 's'
  children: ReactNode
}

export function Button({
  variant = 'ink',
  size = 'm',
  className,
  type = 'button',
  ref,
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(s.btn, s[variant], s[size], 'tap-target', className)}
      {...rest}
    />
  )
}

export function ButtonLink({
  variant = 'ink',
  size = 'm',
  className,
  ...rest
}: Common & LinkProps) {
  return <Link className={cx(s.btn, s[variant], s[size], 'tap-target', className)} {...rest} />
}
