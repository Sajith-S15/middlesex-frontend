import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div className={`surface-card p-4 sm:p-5 ${className}`}>{children}</div>
  );
}
