import * as React from "react"
import {
  LayoutDashboard,
  Calendar,
  PlusCircle,
  Building2,
  Search,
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
import { Badge } from "@/components/ui/badge"

export function CorporateSidebar({ user, ...props }) {
  const navMain = [
    {
      title: "Dashboard",
      url: "/corporate",
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: "Manage Events",
      url: "/corporate/events",
      icon: Calendar,
    },
    {
      title: "Create Event",
      url: "/corporate/events/create",
      icon: PlusCircle,
    },
    {
      title: "Organization",
      url: "/corporate/organization",
      icon: Building2,
    },
    {
      title: "Browse Events",
      url: "/events",
      icon: Search,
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
          <Mountain className="h-6 w-6 text-blue-600" />
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-blue-600">TrekTribe</span>
            <Badge variant="secondary" className="text-xs">Corporate</Badge>
          </div>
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
