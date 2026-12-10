export default function Sparkles({ size = 20, className }) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10 2.5L11.5834 6.75L15.8334 8.33333L11.5834 9.91667L10 14.1667L8.41669 9.91667L4.16669 8.33333L8.41669 6.75L10 2.5Z"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M15.8333 12.5L16.5 14.3333L18.3333 15L16.5 15.6667L15.8333 17.5L15.1666 15.6667L13.3333 15L15.1666 14.3333L15.8333 12.5Z"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </svg>
  );
}
