import React from "react";
import { BRAND_CONFIG, type LogoConceptId } from "@/config/brand";
import { cn } from "@/lib/utils";

interface IlmjoyLogoProps {
  variant?: "full" | "symbol";
  concept?: LogoConceptId;
  className?: string;
}

export function IlmjoyLogo({
  variant = "full",
  concept = BRAND_CONFIG.activeLogoConcept,
  className,
}: IlmjoyLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={36}
        height={36}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="11" className="fill-primary" />
        {concept === "book-pin" && (
          <>
            <path
              d="M20 32.5C20 32.5 30 24.4 30 16.2C30 10.68 25.52 7 20 7C14.48 7 10 10.68 10 16.2C10 24.4 20 32.5 20 32.5Z"
              className="stroke-primary-foreground"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M13.5 14.5C15.8 14.5 18.2 15.2 20 16.6C21.8 15.2 24.2 14.5 26.5 14.5V21.5C24.2 21.5 21.8 22.1 20 23.4C18.2 22.1 15.8 21.5 13.5 21.5V14.5Z"
              className="fill-secondary stroke-primary-foreground"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <path
              d="M20 16.6V23.4"
              className="stroke-primary"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="20" cy="11.5" r="1.9" className="fill-accent" />
          </>
        )}
        {concept === "knowledge-arch" && (
          <>
            <path
              d="M10 30V17C10 11.4 15.2 8.2 20 7C24.8 8.2 30 11.4 30 17V30"
              className="stroke-primary-foreground"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M14 29V18.5C14 14.9 17 12.6 20 11.7C23 12.6 26 14.9 26 18.5V29"
              className="stroke-secondary"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M12.5 25.5C15 24.4 17.6 24.4 20 26C22.4 24.4 25 24.4 27.5 25.5"
              className="stroke-accent"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="20" cy="17.5" r="2" className="fill-accent" />
          </>
        )}
        {concept === "monogram-ij" && (
          <>
            <path
              d="M14 10V26"
              className="stroke-primary-foreground"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M26 10V23.5C26 27.09 23.09 30 19.5 30C16.8 30 14.8 28.5 14 26.2"
              className="stroke-secondary"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <rect x="23" y="9" width="6" height="6" rx="1.5" className="fill-accent" />
          </>
        )}
      </svg>
      {variant === "full" && (
        <span className="flex flex-col leading-none">
          <span className="text-lg font-bold tracking-tight text-foreground">
            {BRAND_CONFIG.name}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            {BRAND_CONFIG.defaultCity}
          </span>
        </span>
      )}
    </span>
  );
}
