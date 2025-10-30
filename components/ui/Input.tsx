import React from "react";
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({className, ...rest}, ref) => (
    <input ref={ref} className={["h-11 px-3 rounded-lg bg-surface1 border border-border text-fg placeholder:text-[var(--fg-3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]", className].filter(Boolean).join(" ")} {...rest}/>
  )
);
Input.displayName = "Input";
