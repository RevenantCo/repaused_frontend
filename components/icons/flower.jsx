export default function Flower({ size = 20, className }) {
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
        d="M9.99998 10.8333C7.49998 10.8333 5.83331 8.75 5.83331 5.83333L7.91665 7.08333L9.99998 3.33333L12.0833 7.08333L14.1666 5.83333C14.1666 8.75 12.5 10.8333 9.99998 10.8333Z"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M10 10.8333V17.5"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M9.99998 15C8.74998 13.3333 7.08331 12.9167 5.83331 13.3333"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M10 14.1667C11.25 12.5 12.9167 12.0833 14.1667 12.5"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </svg>
  );
}
