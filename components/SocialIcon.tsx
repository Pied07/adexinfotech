type SocialIconProps = {
  name?: string | null
  size?: number
}

/** Small, recognizable brand marks for social links configured in Payload. */
export function SocialIcon({ name, size = 16 }: SocialIconProps) {
  const icon = (name || '').toLowerCase().replace(/[\s_-]/g, '')

  if (icon === 'facebook' || icon === 'fb') {
    return (
      <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="12" fill="#1877F2" />
        <path d="M13.5 21v-8.2h2.75l.42-3.2H13.5V7.56c0-.93.26-1.56 1.6-1.56h1.7V3.14A22.7 22.7 0 0 0 14.32 3c-2.46 0-4.14 1.5-4.14 4.26V9.6H7.4v3.2h2.78V21h3.32Z" fill="white" />
      </svg>
    )
  }

  if (icon === 'instagram' || icon === 'insta' || icon === 'ig') {
    return (
      <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none">
        <defs><linearGradient id="instagram-gradient" x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse"><stop stopColor="#FFD600" /><stop offset=".5" stopColor="#FF0069" /><stop offset="1" stopColor="#7638FA" /></linearGradient></defs>
        <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#instagram-gradient)" />
        <rect x="6.3" y="6.3" width="11.4" height="11.4" rx="3.5" stroke="white" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="2.7" stroke="white" strokeWidth="1.8" />
        <circle cx="17.15" cy="6.95" r="1.05" fill="white" />
      </svg>
    )
  }

  if (icon === 'linkedin' || icon === 'linkeddin' || icon === 'linkedln' || icon === 'li') {
    return (
      <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="1" y="1" width="22" height="22" rx="4" fill="#0A66C2" />
        <path d="M7.25 9.25v8.5M7.25 6.4v.1M11.1 17.75v-8.5m0 3.7c.45-2.3 5.65-2.7 5.65 1.15v3.65" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="7.25" cy="6.5" r="1.15" fill="white" />
      </svg>
    )
  }

  if (icon === 'youtube' || icon === 'yt') {
    return (
      <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="1" y="4" width="22" height="16" rx="5" fill="#FF0033" />
        <path d="m10 8.5 6 3.5-6 3.5v-7Z" fill="white" />
      </svg>
    )
  }

  if (icon === 'pinterest' || icon === 'pin') {
    return (
      <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="12" fill="#E60023" />
        <text x="12" y="18" textAnchor="middle" fill="white" fontFamily="Arial, sans-serif" fontSize="17" fontWeight="700">P</text>
      </svg>
    )
  }

  return <span className="social-icon-fallback" aria-hidden="true">{name?.trim().slice(0, 1).toUpperCase() || '?'}</span>
}
