export function DigiPayLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#0040FF" />
      <path
        d="M7.5 8C7.5 7.45 7.95 7 8.5 7H13C15.76 7 18 9.24 18 12C18 14.76 15.76 17 13 17H8.5C7.95 17 7.5 16.55 7.5 16V8Z"
        stroke="#FFFFFF"
        strokeWidth="2"
      />
      <circle cx="12.5" cy="12" r="1.8" fill="#FFFFFF" />
    </svg>
  );
}

export function SnappPayLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#00D170" />
      <path
        d="M15.5 8.5C14.6 7.7 13.4 7.2 12 7.2C9.8 7.2 8.2 8.4 8.2 10.1C8.2 11.7 9.6 12.4 11.8 12.8C14 13.2 15.8 13.8 15.8 15.5C15.8 17.2 14.1 18.3 11.8 18.3C10.1 18.3 8.7 17.6 7.8 16.6"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
