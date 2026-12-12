import React, { ReactNode } from 'react';

interface FadeInScrollProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  key?: React.Key;
}

export function FadeInScroll({ children, className = '' }: FadeInScrollProps) {
  return <div className={className}>{children}</div>;
}
