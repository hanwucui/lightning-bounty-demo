import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  ElementType,
  ReactNode,
} from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonStyleProps {
  variant?: Variant;
  size?: Size;
  className?: string;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonStyleProps {
  children: ReactNode;
}

interface ButtonLinkOwnProps extends ButtonStyleProps {
  children: ReactNode;
}

type ButtonLinkProps<T extends ElementType = "a"> = ButtonLinkOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, keyof ButtonLinkOwnProps | "as">;

const variantClasses: Record<Variant, string> = {
  primary: "bg-[--accent] text-white border border-[--accent] hover:bg-[--accent-dark] hover:border-[--accent-dark]",
  secondary: "bg-transparent text-[--text] border border-[--border] hover:border-[--accent] hover:text-[--accent]",
  ghost: "bg-transparent text-[--text-muted] border border-transparent hover:text-[--text] hover:border-[--border]",
  danger: "bg-transparent text-red-600 border border-red-200 hover:bg-red-600 hover:text-white hover:border-red-600",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  className = "",
}: ButtonStyleProps = {}) {
  return `font-display font-medium transition-colors duration-100 disabled:opacity-40 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;
}

export function Button({
  variant = "primary",
  size = "md",
  children,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonClassName({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink<T extends ElementType = "a">({
  as,
  variant = "primary",
  size = "md",
  children,
  className = "",
  ...props
}: ButtonLinkProps<T>) {
  const Component = (as ?? "a") as ElementType;

  return (
    <Component
      className={buttonClassName({ variant, size, className })}
      {...props}
    >
      {children}
    </Component>
  );
}
