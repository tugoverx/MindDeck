export function BrandMark() {
  return (
    <svg
      className="brand-mark-art"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="12"
        fill="url(#minddeck-mark-bg)"
      />
      <path
        d="m14.1 11.2 11.1-1.6a2 2 0 0 1 2.2 1.7l2 13.9a2 2 0 0 1-1.7 2.2l-11.1 1.6a2 2 0 0 1-2.2-1.7l-2-13.9a2 2 0 0 1 1.7-2.2Z"
        fill="#21153B"
        fillOpacity=".42"
        stroke="white"
        strokeOpacity=".6"
        strokeWidth="1.2"
      />
      <path
        d="M11 13.3a2 2 0 0 1 2-2h10l6 6v11.4a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2V13.3Z"
        fill="url(#minddeck-mark-card)"
        stroke="white"
        strokeWidth="1.4"
      />
      <path d="M23 11.5v4a2 2 0 0 0 2 2h4" stroke="#7044C5" strokeWidth="1.4" />
      <path
        d="M15.5 21h9M15.5 25h6"
        stroke="#7044C5"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
      <path
        d="m31.5 7 .7 1.7 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.7Z"
        fill="#F2E9FF"
      />
      <defs>
        <linearGradient
          id="minddeck-mark-bg"
          x1="5"
          y1="3"
          x2="35"
          y2="39"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#C5AEFF" />
          <stop offset="1" stopColor="#7044C5" />
        </linearGradient>
        <linearGradient
          id="minddeck-mark-card"
          x1="11"
          y1="11"
          x2="28"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFF" />
          <stop offset="1" stopColor="#EEE7FF" />
        </linearGradient>
      </defs>
    </svg>
  );
}
