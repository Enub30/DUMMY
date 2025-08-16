"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MoreVertical } from "lucide-react";
import { cRoles } from "@/roles/roles.types";

interface FloatingNavProps {
  handleRoleChange: (role: any) => void;
  activeRoleName?: string | null;
}

export const FloatingNav: React.FC<FloatingNavProps> = ({
  handleRoleChange,
  activeRoleName = null,
}) => {
  const [open, setOpen] = useState(false);
  const floatingRoles = ["CEO", "CTO", "CMO", "CFO"];
  const navRoles = cRoles.filter((role) => floatingRoles.includes(role.name));

  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="fixed right-0 top-1/2 -translate-y-1/2 z-50 hidden md:block"
    >
      {/* Main container with Canva-style design */}
      <div className="relative">
        {/* Toggle button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setOpen(!open)}
          className={`w-12 h-12 bg-white shadow-lg border border-gray-200/50 rounded-l-xl flex items-center justify-center transition-all duration-200 hover:shadow-xl hover:border-gray-300/50 ${
            open ? 'bg-gray-50' : ''
          }`}
          style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
        >
          <motion.div
            animate={{ rotate: open ? 90 : 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <MoreVertical className="h-5 w-5 text-gray-600" />
          </motion.div>
        </motion.button>

        {/* Role buttons menu */}
        <AnimatePresence>
          {open && (
            <>
              {/* Background overlay for menu */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, x: 10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95, x: 10 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute right-12 top-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl border border-gray-200/50 p-3 min-w-[200px]"
                style={{
                  filter: 'drop-shadow(0 20px 25px rgb(0 0 0 / 0.08)) drop-shadow(0 8px 10px rgb(0 0 0 / 0.04))'
                }}
              >
                {/* Menu header */}
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3 px-2">
                  Select Role
                </div>

                {/* Role buttons */}
                <div className="space-y-1">
                  {navRoles.map((role, index) => (
                    <motion.button
                      key={role.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: index * 0.03,
                        duration: 0.2,
                        ease: "easeOut"
                      }}
                      onClick={() => {
                        handleRoleChange(role);
                        setOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 text-left group ${
                        activeRoleName === role.name
                          ? 'bg-blue-50 border border-blue-200'
                          : 'hover:bg-gray-50 border border-transparent'
                      }`}
                    >
                      {/* Role icon */}
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm ${role.color} shadow-sm`}>
                        {role.icon}
                      </div>

                      {/* Role info */}
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 text-sm">
                          {role.name}
                        </div>
                        <div className="text-xs text-gray-500 capitalize">
                          {role.name.toLowerCase()} role
                        </div>
                      </div>

                      {/* Active indicator */}
                      {activeRoleName === role.name && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-2 h-2 bg-blue-500 rounded-full"
                        />
                      )}

                      {/* Hover indicator */}
                      <div className="w-1 h-4 bg-gray-300 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                    </motion.button>
                  ))}
                </div>

                {/* Menu footer */}
                <div className="border-t border-gray-100 mt-3 pt-3">
                  <div className="text-xs text-gray-400 text-center">
                    Choose your workspace role
                  </div>
                </div>
              </motion.div>

              {/* Arrow pointing to toggle button */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: 0.1, duration: 0.15 }}
                className="absolute right-11 top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-l border-t border-gray-200/50 rotate-45 transform origin-center"
                style={{
                  filter: 'drop-shadow(0 -2px 4px rgb(0 0 0 / 0.05))'
                }}
              />
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};