import LiquidGlass from "liquid-glass-react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";

export interface GlassProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  cornerRadius?: number;
  displacementScale?: number;
  blurAmount?: number;
  saturation?: number;
  aberrationIntensity?: number;
  elasticity?: number;
  overLight?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}

export default function Glass({
  children,
  className = "",
  innerClassName = "",
  cornerRadius = 24,
  displacementScale = 40,
  blurAmount = 0.06,
  saturation = 140,
  aberrationIntensity = 1.6,
  elasticity = 0.15,
  overLight,
  onClick,
  style,
}: GlassProps) {
  const clickable = Boolean(onClick);
  const handleKey = clickable
    ? (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }
    : undefined;

  return (
    <div
      className={`glass-host ${className}${clickable ? " is-clickable" : ""}`}
      style={{ ...style, borderRadius: cornerRadius }}
      onClick={onClick}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={handleKey}
    >
      <LiquidGlass
        className="glass-surface"
        cornerRadius={cornerRadius}
        displacementScale={displacementScale}
        blurAmount={blurAmount}
        saturation={saturation}
        aberrationIntensity={aberrationIntensity}
        elasticity={elasticity}
        overLight={overLight}
        padding="0"
      >
        <div className={`glass-inner ${innerClassName}`}>{children}</div>
      </LiquidGlass>
    </div>
  );
}