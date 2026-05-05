import React from 'react';

interface TooltipProps {
  text: string;
  children: React.ReactNode;
}

export function Tooltip({ text, children }: TooltipProps) {
  return (
    <span className="tooltip-wrapper cursor-help">
      {children}
      <span className="tooltip-content w-52">{text}</span>
    </span>
  );
}
