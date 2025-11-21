import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Search } from "lucide-react";
import Image from "next/image";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="w-full">
        {/* <div className="px-10 py-5 flex justify-between">
          <div className="flex items-center gap-x-4">
            <SidebarTrigger />
            <Search className="size-5 text-light-grey-500" />
          </div>
          <div className="rounded-full">
            <Image
              src="/user-profile.png"
              alt="Photo Profile"
              width={200}
              height={200}
              className="rounded-full size-9"
            />
          </div>
        </div> */}
        <div className="p-6">{children}</div>
      </main>
    </SidebarProvider>
  );
}
