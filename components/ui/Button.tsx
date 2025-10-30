import { clsx } from "clsx";
import React from "react";
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary"|"secondary"|"ghost", size?: "sm"|"md"|"lg" };
export const Button: React.FC<Props> = ({ className, variant="primary", size="md", ...rest }) => {
  const base = "inline-flex items-center justify-center rounded-lg transition-all duration-tap ease-std focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0";
  const sizes = { sm: "h-9 px-3 text-sm", md: "h-10 px-4 text-sm", lg: "h-11 px-5 text-base" }[size];
  const variants = {
    primary: "bg-[var(--accent)] text-[var(--inverse)] hover:brightness-110 active:brightness-95",
    secondary: "bg-surface1 text-fg border border-border hover:bg-[color-mix(in_oklab,var(--surface1)_92%,white)]",
    ghost: "text-fg hover:bg-surface1"
  }[variant];
  return <button className={clsx(base, sizes, variants, className)} {...rest} />;
}
