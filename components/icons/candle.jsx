export default function Candle({ size = 20, className }) {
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
        d="M9.99998 1.66667C11.25 3.33333 11.6666 4.33333 11.6666 5C11.6666 5.44203 11.4911 5.86595 11.1785 6.17851C10.8659 6.49107 10.442 6.66667 9.99998 6.66667C9.55795 6.66667 9.13403 6.49107 8.82147 6.17851C8.50891 5.86595 8.33331 5.44203 8.33331 5C8.33331 4.33333 8.74998 3.33333 9.99998 1.66667Z"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M8.33333 8.33333H11.6667C12.1269 8.33333 12.5 8.70643 12.5 9.16667V16.6667C12.5 17.1269 12.1269 17.5 11.6667 17.5H8.33333C7.8731 17.5 7.5 17.1269 7.5 16.6667V9.16667C7.5 8.70643 7.8731 8.33333 8.33333 8.33333Z"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M5 17.5H15"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </svg>
  );
}
