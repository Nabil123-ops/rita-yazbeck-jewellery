import { Link } from "@tanstack/react-router";

export function Brand() {
  return (
    <Link to="/" dir="ltr" aria-label="Rita Yazbeck Jewellery" className="brand">
      <img src="/editorial/ry-emblem.webp" width="294" height="240" alt="" />
      <span>
        Rita Yazbeck<small>Jewellery</small>
      </span>
    </Link>
  );
}

export function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M3.5 17A10 10 0 1 1 7 20.6l-5 1.3z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        fill="currentColor"
        d="M8.7 6.7c-.4 0-1 .1-1.4.6-.5.6-1 1.3-1 2.4 0 1.5 1.2 3.4 2.7 4.9 1.5 1.5 3.8 2.8 5.7 2.8 1.1 0 2.5-.8 2.8-1.6.2-.5.3-1.2.2-1.4-.2-.3-2.7-1.5-3-1.5-.3 0-.6.5-1.3 1.3-.2.2-.4.2-.7.1a8 8 0 0 1-3.5-3.1c-.2-.3 0-.5.2-.7.6-.7.9-1 .7-1.5l-.9-2c-.1-.2-.3-.3-.5-.3Z"
      />
    </svg>
  );
}
