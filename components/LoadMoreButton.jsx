import { ArrowDown } from "lucide-react";
import Button from "./Button";

export default function LoadMoreButton({ loading, onClick }) {
  return (
    <Button
      type="button"
      filled={false}
      icon={<ArrowDown size={16} />}
      disabled={loading}
      onClick={onClick}
      className="border-[#363c36] text-[#A3A89F] hover:border-[#B3E378] hover:text-[#B3E378]"
    >
      {loading ? "Loading..." : "Load more"}
    </Button>
  );
}