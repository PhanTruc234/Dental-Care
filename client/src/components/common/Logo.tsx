// Logo dựng lại bằng SVG (răng + vầng khuyết + lấp lánh, tông teal).
// Muốn dùng đúng file PNG của bạn: lưu vào client/public/logo.png rồi
// thay <Logo/> bằng <img src="/logo.png" .../> trong header.
export function Logo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-label="DentalCare logo" role="img">
      <defs>
        <linearGradient id="dc-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6ec6d6" />
          <stop offset="100%" stopColor="#0e7c8b" />
        </linearGradient>
      </defs>
      {/* vầng khuyết */}
      <path d="M80 28a36 36 0 1 0 3 44 28 28 0 1 1-3-44z" fill="url(#dc-grad)" />
      {/* răng */}
      <path
        d="M50 30c-7-8-23-6-23 8 0 9 3 15 5 24 1 5 7 5 7-1 0-5 2-8 6-8s6 3 6 8c0 6 6 6 7 1 2-9 5-15 5-24 0-14-16-16-23-8z"
        fill="#ffffff"
        stroke="url(#dc-grad)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* lấp lánh */}
      <path d="M82 12l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="url(#dc-grad)" />
    </svg>
  )
}
