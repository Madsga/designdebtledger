import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { forwardRef } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon';
const variantClass: Record<ButtonVariant, string> = { primary: 'btn-p', secondary: 'btn-s', ghost: 'btn-g', icon: 'btn-icon' };

interface Look {
  variant?: ButtonVariant;
  icon?: IconName;
  /** Full width. */
  wide?: boolean;
  /** Ghost button with no padding, used inline in rows ("Open", "See all"). */
  bare?: boolean;
  /** Small padding, used in card footers ("Kudos", "View item"). */
  compact?: boolean;
}

function classes({ variant = 'secondary', wide, bare, compact }: Look, extra?: string) {
  return ['btn', variantClass[variant], wide && 'btn-w', bare && 'btn-link', compact && 'btn-compact', extra]
    .filter(Boolean)
    .join(' ');
}

type ButtonProps = Look & ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode };

/** Button: primary, secondary, ghost or icon. Icon-only buttons must pass aria-label. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, icon, wide, bare, compact, className, children, type = 'button', ...rest },
  ref,
) {
  if (variant === 'icon' && !rest['aria-label']) console.warn('Icon-only Button needs aria-label');
  return (
    <button ref={ref} type={type} className={classes({ variant, wide, bare, compact }, className)} {...rest}>
      {icon && <Icon name={icon} size={variant === 'icon' ? 18 : 16} />}
      {children}
    </button>
  );
});

type ButtonLinkProps = Look & LinkProps & { children?: ReactNode };

/** A router link that looks like a button. */
export function ButtonLink({ variant, icon, wide, bare, compact, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={classes({ variant, wide, bare, compact }, className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </Link>
  );
}

type ExternalProps = Look & AnchorHTMLAttributes<HTMLAnchorElement>;
export function ButtonAnchor({ variant, icon, wide, bare, compact, className, children, ...rest }: ExternalProps) {
  return (
    <a className={classes({ variant, wide, bare, compact }, className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </a>
  );
}
