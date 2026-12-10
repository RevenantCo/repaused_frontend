export default function Pencil({ size = 20, className }) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath="url(#clip0_7_75)">
        <path
          d="M14.1667 2.5C14.3736 2.23463 14.6345 2.01626 14.9322 1.85937C15.2299 1.70247 15.5576 1.61063 15.8935 1.58993C16.2293 1.56922 16.5658 1.62013 16.8805 1.73928C17.1952 1.85843 17.481 2.0431 17.7189 2.28105C17.9569 2.519 18.1416 2.8048 18.2607 3.11951C18.3799 3.43422 18.4308 3.77066 18.4101 4.10654C18.3894 4.44241 18.2975 4.77005 18.1406 5.06775C17.9837 5.36545 17.7654 5.62641 17.5 5.83333L6.24999 17.0833L1.66666 18.3333L2.91666 13.75L14.1667 2.5Z"
          strokeWidth="1.45833"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="currentColor"
        />
      </g>
      <defs>
        <clipPath id="clip0_7_75">
          <rect width="20" height="20" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}
