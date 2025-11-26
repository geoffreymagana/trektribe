import * as React from "react"
import {
  Home,
  Calendar,
  Heart,
  Ticket,
  User,
  Mountain,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Link } from "react-router-dom"

export function UserSidebar({ user, ...props }) {
  const navMain = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Home,
      isActive: true,
    },
    {
      title: "Browse Events",
      url: "/events",
      icon: Calendar,
    },
    {
      title: "Saved Events",
      url: "/saved-events",
      icon: Heart,
    },
    {
      title: "My Bookings",
      url: "/bookings",
      icon: Ticket,
    },
    {
      title: "Profile",
      url: "/profile",
      icon: User,
    },
  ]

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <Link to="/" className="flex items-center gap-2 px-2 py-1.5">
          <Mountain className="h-6 w-6 text-green-600" />
          <span className="text-lg font-bold text-green-600">TrekTribe</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
