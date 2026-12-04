import type { ButtonHTMLAttributes, CSSProperties, Ref } from "react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "secondary" | "outline" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "md" | "sm" | "xs";
  ref?: Ref<HTMLButtonElement>;
};

export function Button({ variant = "primary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} data-variant={variant} data-size={size} className={cn("ds-btn", className)} {...props} />;
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: IconName;
  label: string;
  variant?: Variant;
  size?: 44 | 40 | 38 | 36 | 32 | 30;
  iconSize?: number;
  filled?: boolean;
  ref?: Ref<HTMLButtonElement>;
};

export function IconButton({
  icon, label, variant = "ghost", size = 36, iconSize = 20, filled, className, style, type = "button", children, ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      data-variant={variant}
      data-icon=""
      className={cn("ds-btn", className)}
      style={{ "--size": `${size}px`, ...style } as CSSProperties}
      {...props}
    >
      {children ?? <Icon name={icon} size={iconSize} filled={filled} />}
    </button>
  );
}
