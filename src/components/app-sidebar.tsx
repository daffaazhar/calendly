"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { MenuBoard, LogoutCurve, Setting2 } from "iconsax-reactjs";
import { Button } from "@/components/ui/button";

const items = [
  { title: "Dashboard", url: "/dashboard", icon: MenuBoard },
  { title: "Setting", url: "/setting", icon: Setting2 },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/");
  };

  return (
    <Sidebar>
      <SidebarHeader>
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
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroupContent>
          <SidebarMenu>
            {items.map((item) => {
              const isActive = pathname.startsWith(item.url);

              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive}>
                    <Link href={item.url} className="flex items-center gap-x-3">
                      <item.icon
                        className={`size-5! ${
                          isActive ? "text-white" : "text-light-grey-500"
                        }`}
                      />
                      <span
                        className={`${
                          isActive ? "text-white" : "text-light-grey-900"
                        }`}
                      >
                        {item.title}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarContent>

      <SidebarFooter>
        <Button
          onClick={handleLogout}
          variant="destructive"
          className="w-full flex items-center gap-x-2"
        >
          <LogoutCurve className="size-5!" />
          Logout
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
