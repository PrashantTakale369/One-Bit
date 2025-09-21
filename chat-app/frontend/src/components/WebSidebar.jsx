import React from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  ClipboardList,
  Bot,
  Users,
  BarChart3,
  BookOpen,
} from "lucide-react";

const navItems = [
  // Student Dashboard now points to /dashboard
  { name: "Student Dashboard", path: "/dashboard", icon: Home },
  { name: "Screening Tests", path: "/screening-tests", icon: ClipboardList },
  { name: "AI Chatbot", path: "/chatbot", icon: Bot },
  // Peer Support now points to root (/)
  { name: "Peer Support", path: "/", icon: Users },
  { name: "Gamification & Habits", path: "/habits", icon: BarChart3 },
  { name: "Resource Hub", path: "/resources", icon: BookOpen },
];

const WebSidebar = () => {
  return (
    <aside className="w-64 h-full border-r border-base-300 bg-base-100 flex flex-col">
      {/* Logo / Brand */}
      <div className="px-6 py-4 border-b border-base-300">
        <h1 className="text-xl font-bold">MindShield</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/"} // ensure root link is matched exactly
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-base-content hover:bg-base-200"
                }`
              }
            >
              <Icon className="size-5" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default WebSidebar;
