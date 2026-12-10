export default function Shovel({ size = 20, className }) {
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
        d="M12.0833 7.91667L17.5 2.5"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M15.8333 0.833334L19.1666 4.16667"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M10.4167 6.25L3.83336 12.8333C3.52798 13.1449 3.35693 13.5637 3.35693 14C3.35693 14.4363 3.52798 14.8551 3.83336 15.1667L4.83336 16.1667C5.14491 16.472 5.56377 16.6431 6.00003 16.6431C6.43628 16.6431 6.85515 16.472 7.1667 16.1667L13.75 9.58333L10.4167 6.25Z"
        strokeWidth="1.45833"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </svg>
  );
}
