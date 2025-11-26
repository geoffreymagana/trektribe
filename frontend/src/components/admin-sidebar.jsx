import * as React from "react"
import {
  Home,
  Users,
  Calendar,
  BarChart3,
  Search,
  Mountain,
  Shield,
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

export function AdminSidebar({ user, ...props }) {
  const navMain = [
    {
      title: "Dashboard",
      url: "/admin",
      icon: Home,
      isActive: true,
    },
    {
      title: "User Management",
      url: "/admin/users",
      icon: Users,
    },
    {
      title: "Event Moderation",
      url: "/admin/events",
      icon: Calendar,
    },
    {
      title: "Analytics",
      url: "/admin/analytics",
      icon: BarChart3,
    },
    {
      title: "Browse Events",
      url: "/events",
      icon: Search,
    },
  ]

  return (
    <Sidebar collapsible="icon" variant="inset" {...props}>
      <SidebarHeader>
        <Link to="/" className="flex items-center gap-2 px-2 py-1.5">
          <Shield className="h-6 w-6 text-red-600" />
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold">TrekTribe</span>
            <Badge variant="destructive" className="text-xs">Admin</Badge>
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
