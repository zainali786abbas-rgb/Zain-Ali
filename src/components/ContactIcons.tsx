interface ContactIconProps {
  className?: string;
}

export function GmailLogoIcon({ className = 'w-5 h-5' }: ContactIconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left blue pillar */}
      <path
        d="M4 9.5V23.5C4 24.6 4.9 25.5 6 25.5H9V14.8L4 11V9.5Z"
        fill="#4285F4"
      />
      {/* Right green pillar */}
      <path
        d="M28 9.5V23.5C28 24.6 27.1 25.5 26 25.5H23V14.8L28 11V9.5Z"
        fill="#34A853"
      />
      {/* Right yellow diagonal flap */}
      <path
        d="M23 14.8V8.4L25.4 6.6C26.7 5.6 28 6.5 28 8.1V11L23 14.8Z"
        fill="#FBBC04"
      />
      {/* Left dark-red corner flap */}
      <path
        d="M4 11V8.1C4 6.5 5.3 5.6 6.6 6.6L9 8.4V14.8L4 11Z"
        fill="#C5221F"
      />
      {/* Center red M-chevron */}
      <path
        d="M9 8.4L16 13.7L23 8.4V14.8L16 20.1L9 14.8V8.4Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function ContactPhoneLogoIcon({ className = 'w-5 h-5' }: ContactIconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Signal arcs */}
      <path
        d="M19.5 6.5C22.8 7.3 24.7 9.2 25.5 12.5"
        stroke="#34d399"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M18.8 10.2C20.5 10.7 21.3 11.5 21.8 13.2"
        stroke="#6ee7b7"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Telephone handset */}
      <path
        d="M7.6 6.2C8.3 5.5 9.4 5.5 10.1 6.2L12.7 8.8C13.3 9.4 13.4 10.4 12.8 11.1L11.4 12.8C12.5 15.1 14.4 17.5 19.2 20.6L20.9 19.2C21.6 18.6 22.6 18.7 23.2 19.3L25.8 21.9C26.5 22.6 26.5 23.7 25.8 24.4L24.2 25.9C22.9 27.1 21 27.5 19.3 26.9C13.2 24.6 7.4 18.8 5.1 12.7C4.5 11 4.9 9.1 6.1 7.8L7.6 6.2Z"
        stroke="#10b981"
        strokeWidth="2.1"
        strokeLinejoin="round"
        fill="#10b981"
        fillOpacity="0.16"
      />
    </svg>
  );
}
