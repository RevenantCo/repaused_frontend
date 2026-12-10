export default function User({ size = 20, className }) {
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
        d="M13.3333 6.66667C13.3333 8.50762 11.8409 10 9.99999 10C8.15904 10 6.66666 8.50762 6.66666 6.66667C6.66666 4.82572 8.15904 3.33334 9.99999 3.33334C11.8409 3.33334 13.3333 4.82572 13.3333 6.66667Z"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M3.33334 17.5C3.33334 15.7319 4.03572 14.0362 5.28596 12.786C6.53621 11.5357 8.2319 10.8333 10 10.8333C11.7681 10.8333 13.4638 11.5357 14.7141 12.786C15.9643 14.0362 16.6667 15.7319 16.6667 17.5"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </svg>
  );
}
