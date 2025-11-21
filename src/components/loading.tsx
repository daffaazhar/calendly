import { Loader2Icon } from "lucide-react";

export default function Loading({
  fullHeight = true,
}: {
  fullHeight?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center ${
        fullHeight ? "h-screen" : ""
      }`}
    >
      <Loader2Icon className="size-8 animate-spin" />
    </div>
  );
}
