export default function Logo({ size = 20, className }) {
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
        d="M5 17.5V8.33334C5 7.00725 5.52678 5.73548 6.46447 4.7978C7.40215 3.86012 8.67392 3.33334 10 3.33334C11.3261 3.33334 12.5979 3.86012 13.5355 4.7978C14.4732 5.73548 15 7.00725 15 8.33334V17.5"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M2.5 17.5H17.5"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M8.33334 7.91666V12.0833M11.6667 7.91666V12.0833"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </svg>
  );
}
