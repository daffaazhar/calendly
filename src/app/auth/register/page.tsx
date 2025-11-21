import Image from "next/image";
import RegisterForm from "@/containers/auth/register-form";

export default function Page() {
  return (
    <div className="h-full py-20 flex flex-col justify-between items-center">
      <div className="flex items-center gap-x-2">
        <Image
          src="/logo.svg"
          alt="Logo Kasir Pintar"
          width={750}
          height={750}
          className="w-8"
        />
        <h1 className="font-semibold text-lg">Calendly</h1>
      </div>
      <div className="text-center">
        <h1 className="font-semibold text-[34px] text-grey-900">
          Welcome Back!
        </h1>
        <p className="text-base text-grey-700 mb-6">
          Hello, Please complete this form to register!
        </p>
        <RegisterForm />
      </div>
      <p className="text-grey-700">
        Copyright Calendly ©2025. All rights reserved.
      </p>
    </div>
  );
}
