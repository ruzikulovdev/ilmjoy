import React from "react";
import { cn } from "@/lib/utils";
import type { PlaceCategoryId } from "@/types/domain";

interface CategoryIconProps {
  category: PlaceCategoryId;
  className?: string;
}

export function CategoryIcon({ category, className }: CategoryIconProps) {
  const shared = cn("w-6 h-6 shrink-0", className);

  switch (category) {
    case "library":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={shared} aria-hidden="true">
          <path
            d="M5 24V9C5 7.9 5.9 7 7 7H14C15.1 7 16 7.9 16 9V25C14.8 24.2 13.4 23.8 11.8 23.8H5Z"
            className="stroke-primary"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M27 24V9C27 7.9 26.1 7 25 7H18C16.9 7 16 7.9 16 9V25C17.2 24.2 18.6 23.8 20.2 23.8H27Z"
            className="stroke-primary"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="5.5" r="1.5" className="fill-accent" />
        </svg>
      );
    case "education_center":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={shared} aria-hidden="true">
          <path
            d="M4 12L16 6L28 12L16 18L4 12Z"
            className="stroke-primary"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M8 14.5V22C8 24.2 11.6 26 16 26C20.4 26 24 24.2 24 22V14.5"
            className="stroke-primary"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M26 13V20" className="stroke-accent" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "university":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={shared} aria-hidden="true">
          <path
            d="M4 11L16 5L28 11H4Z"
            className="stroke-primary"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M7 14V24M13 14V24M19 14V24M25 14V24"
            className="stroke-primary"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M4 26H28" className="stroke-accent" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "bookstore":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={shared} aria-hidden="true">
          <rect x="6" y="6" width="16" height="20" rx="2" className="stroke-primary" strokeWidth="2" />
          <path d="M10 6V26" className="stroke-primary" strokeWidth="2" />
          <rect x="22" y="9" width="4" height="17" rx="1" className="stroke-accent" strokeWidth="2" />
        </svg>
      );
    case "coworking":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={shared} aria-hidden="true">
          <rect x="6" y="7" width="20" height="14" rx="2" className="stroke-primary" strokeWidth="2" />
          <path d="M3 25H29" className="stroke-primary" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="14" r="2.2" className="fill-accent" />
        </svg>
      );
    case "study_cafe":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={shared} aria-hidden="true">
          <path
            d="M6 12H21V19C21 22.866 17.866 26 14 26H13C9.134 26 6 22.866 6 19V12Z"
            className="stroke-primary"
            strokeWidth="2"
          />
          <path
            d="M21 13H23.5C25.433 13 27 14.567 27 16.5C27 18.433 25.433 20 23.5 20H21"
            className="stroke-primary"
            strokeWidth="2"
          />
          <path d="M10 7V9M14 6V9M18 7V9" className="stroke-accent" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className={shared} aria-hidden="true">
          <path
            d="M16 5L19 13L27 16L19 19L16 27L13 19L5 16L13 13L16 5Z"
            className="stroke-primary"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="2.2" className="fill-accent" />
        </svg>
      );
  }
}
