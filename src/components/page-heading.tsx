import Link from "next/link";
import { ArrowLeft } from "iconsax-reactjs";

export default function PageHeading({
  title,
  description,
  icon: Icon,
  withBackIcon = false,
  to,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  withBackIcon?: boolean;
  to?: string;
}) {
  return (
    <div className={`flex items-center ${withBackIcon ? "gap-x-3.5" : ""}`}>
      {withBackIcon && (
        <Link href={to as string} className="p-2">
          <ArrowLeft color="#4B5675" />
        </Link>
      )}
      <div className="flex items-center gap-x-3">
        <div className="bg-neutral-900 rounded-lg p-2">
          <Icon color="#FFFFFF" />
        </div>
        <div>
          <h1 className="text-neutral-900 text-xl font-semibold">{title}</h1>
          <p className="text-sm text-neutral-700">{description}</p>
        </div>
      </div>
    </div>
  );
}
