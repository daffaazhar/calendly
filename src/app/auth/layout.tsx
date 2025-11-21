import Image from "next/image";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <div className="hidden w-1/2 bg-[#FF6F1E33] lg:flex justify-center items-center">
        <Image
          src="/auth-illustration.svg"
          alt="Auth Illustration"
          width={500}
          height={500}
        />
      </div>
      <div className="w-full lg:w-1/2 bg-white">{children}</div>
    </div>
  );
}
