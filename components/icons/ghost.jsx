export default function Ghost({ size = 20, className }) {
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
        d="M9.99998 1.66667C8.23187 1.66667 6.53618 2.36905 5.28593 3.61929C4.03569 4.86953 3.33331 6.56522 3.33331 8.33333V18.3333L5.83331 15.8333L7.91665 17.9167L9.99998 15.8333L12.0833 17.9167L14.1666 15.8333L16.6666 18.3333V8.33333C16.6666 6.56522 15.9643 4.86953 14.714 3.61929C13.4638 2.36905 11.7681 1.66667 9.99998 1.66667Z"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M7.5 8.33333H7.50833M12.5 8.33333H12.5083"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </svg>
  );
}
