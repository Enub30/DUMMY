"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useAnimation } from "framer-motion";

const LandingPage: React.FC = () => {
  const [inputValue, setInputValue] = useState("");
  const glowControls = useAnimation();

  // Environment check for debugging
  React.useEffect(() => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      console.warn(
        "⚠️ Missing Supabase environment variables. Please check your .env.local file."
      );
    }
  }, []);

  const GradientAnimatedText = (text: string) => (
    <motion.span
      className="relative"
      style={{
        background:
          "linear-gradient(135deg, #e2e8f0 0%, #94a3b8 30%, #64748b 60%, #e2e8f0 100%)",
        backgroundSize: "200% 200%",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
        filter: "drop-shadow(0 0 2px rgba(148, 163, 184, 0.5))",
      }}
      animate={{
        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      whileHover={{
        scale: 1.02,
        filter: "drop-shadow(0 0 8px rgba(56, 189, 248, 0.8))",
      }}>
      {text}
    </motion.span>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none select-none z-10">
          {/* 0 - Bottom left to center-left */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            transition={{ duration: 1 }}
            className="absolute text-[35rem] font-medium"
            style={{
              bottom: "-8rem",
              left: "-2rem",
              lineHeight: 1,
              backgroundImage: "linear-gradient(to right, #FF6EC4, #7873F5)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
            0
          </motion.h1>

          {/* 2 - Center of screen */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            transition={{ duration: 1.2 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[37rem] font-medium"
            style={{
              lineHeight: 1,
              backgroundImage: "linear-gradient(to right, #FF6EC4, #7873F5)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
            2
          </motion.h1>

          {/* 1 - Top right to center-right */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            transition={{ duration: 1.4 }}
            className="absolute text-[40rem] font-medium"
            style={{
              top: "-6rem",
              right: "-2rem",
              lineHeight: 1,
              backgroundImage: "linear-gradient(to right, #FF6EC4, #7873F5)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
            1
          </motion.h1>
        </div>

        {/* Large circle outline on the right */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, delay: 0.5 }}
          className="absolute -right-32 md:-right-64 top-1/2 -translate-y-1/2 w-64 h-64 md:w-96 md:h-96 border border-gray-700 rounded-full"
        />

        {/* Smaller circles on the left */}
        <motion.div
          initial={{ opacity: 0, x: -100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.2, delay: 0.3 }}
          className="absolute -left-16 md:-left-32 top-1/3 w-48 h-48 md:w-64 md:h-64 border border-gray-700 rounded-full"
        />
        <motion.div
          initial={{ opacity: 0, x: -150 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.4, delay: 0.7 }}
          className="absolute -left-24 md:-left-48 bottom-1/4 w-56 h-56 md:w-80 md:h-80 border border-gray-700 rounded-full"
        />

        {/* Square outlines on the right - hidden on mobile */}
        <motion.div
          initial={{ opacity: 0, rotate: -45 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 1 }}
          className="hidden md:block absolute right-8 top-16 w-24 h-24 border border-gray-700"
        />
        <motion.div
          initial={{ opacity: 0, rotate: 45 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 1.2 }}
          className="hidden md:block absolute right-32 bottom-32 w-32 h-32 border border-gray-700"
        />
      </div>

      {/* Header - responsive */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 flex items-center justify-between px-4 sm:px-8 py-4 sm:py-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
            <div className="w-4 h-4 bg-white rounded-full opacity-80"></div>
          </div>
          <span className="text-lg sm:text-xl font-semibold">021 AI</span>
        </div>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          <a
            href="#"
            className="text-gray-300 hover:text-white transition-colors">
            Features
          </a>
          <a
            href="/pricing"
            className="text-gray-300 hover:text-white transition-colors">
            Pricing
          </a>
          <a
            href="#"
            className="text-gray-300 hover:text-white transition-colors">
            Community
          </a>
        </nav>

        {/* Mobile menu button */}
        <button className="md:hidden text-gray-300 hover:text-white">
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        {/* Desktop auth buttons */}
        <div className="hidden md:flex items-center space-x-4">
          <Link href="/login">
            <span className="inline-block px-4 py-2 rounded-lg text-gray-300 hover:text-white transition-all duration-300 ease-in-out hover:bg-gray-700 hover:scale-105 cursor-pointer">
              Sign In
            </span>
          </Link>
          <Link href="/register">
            <span className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all duration-300 ease-in-out hover:scale-105 cursor-pointer">
              Sign up →
            </span>
          </Link>
        </div>
      </motion.header>

      {/* Main content - responsive */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-120px)] px-4 sm:px-8">
        {/* Main heading - responsive */}
        <motion.h1
          // initial={{ y: 50, opacity: 0 }}
          // animate={{ y: 0, opacity: 1 }}
          // transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
          // className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-center mb-8 sm:mb-12 max-w-5xl leading-tight"
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-center mb-8 sm:mb-12 max-w-5xl leading-tight"
          style={{
            background:
              "linear-gradient(135deg, #e2e8f0 0%, #94a3b8 30%, #64748b 60%, #e2e8f0 100%)",
            backgroundSize: "200% 200%",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            filter: "drop-shadow(0 0 2px rgba(148, 163, 184, 0.5))",
          }}
          animate={{
            backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          whileHover={{
            scale: 1.02,
            filter: "drop-shadow(0 0 8px rgba(56, 189, 248, 0.8))",
          }}>
          What do you want to build?
        </motion.h1>

        {/* Chat bubble with glowing hover effect and framer motion */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
          whileHover={{ scale: 1.05 }}
          onHoverStart={() => {
            glowControls.start({
              boxShadow: [
                "0 0 20px rgba(34, 211, 238, 0.4)",
                "0 0 40px rgba(34, 211, 238, 0.6)",
                "0 0 20px rgba(34, 211, 238, 0.4)",
              ],
              transition: { duration: 2, repeat: Infinity },
            });
          }}
          onHoverEnd={() => {
            glowControls.start({
              boxShadow: "0 0 0px rgba(34, 211, 238, 0)",
              transition: { duration: 0.5 },
            });
          }}
          className="mb-8 relative group cursor-pointer">
          {/* Glowing background layers */}
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400/20 to-blue-500/20 blur-xl"
            initial={{ opacity: 0, scale: 1 }}
            whileHover={{ opacity: 1, scale: 1.1 }}
            transition={{ duration: 0.5 }}
          />
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400/10 to-blue-500/10 blur-2xl"
            initial={{ opacity: 0, scale: 1 }}
            whileHover={{ opacity: 1, scale: 1.25 }}
            transition={{ duration: 0.7 }}
          />

          {/* Main chat bubble */}
          <motion.div
            animate={glowControls}
            className="relative bg-gray-800 rounded-full px-4 sm:px-6 py-3 flex items-center space-x-3 border border-gray-700 group-hover:border-cyan-400/50 transition-all duration-300">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="w-6 h-6 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0 group-hover:shadow-lg group-hover:shadow-cyan-400/50 transition-shadow duration-300">
              <div className="w-3 h-3 bg-white rounded-full opacity-80"></div>
            </motion.div>

            {/* Textured text with gradient and animations */}
            <motion.span
              className="text-xs sm:text-sm font-medium relative"
              style={{
                background:
                  "linear-gradient(135deg, #e2e8f0 0%, #94a3b8 30%, #64748b 60%, #e2e8f0 100%)",
                backgroundSize: "200% 200%",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                filter: "drop-shadow(0 0 2px rgba(148, 163, 184, 0.5))",
              }}
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              whileHover={{
                scale: 1.02,
                filter: "drop-shadow(0 0 8px rgba(56, 189, 248, 0.8))",
              }}>
              Hi! I`m 021 AI. Pitch your startup idea and I`ll help you validate
              it
            </motion.span>
          </motion.div>

          {/* Animated light particles with framer motion */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.5 }}>
            <motion.div
              className="absolute top-2 left-8 w-1 h-1 bg-cyan-400 rounded-full"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.7, 1, 0.7],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: 0,
              }}
            />
            <motion.div
              className="absolute top-4 right-12 w-1 h-1 bg-blue-400 rounded-full"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.7, 1, 0.7],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: 0.5,
              }}
            />
            <motion.div
              className="absolute bottom-3 left-16 w-1 h-1 bg-cyan-300 rounded-full"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.7, 1, 0.7],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: 1,
              }}
            />
            <motion.div
              className="absolute bottom-2 right-8 w-1 h-1 bg-blue-300 rounded-full"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.7, 1, 0.7],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: 1.5,
              }}
            />
          </motion.div>
        </motion.div>

        {/* Input area - responsive */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.2, ease: "easeOut" }}
          className="w-full max-w-3xl mb-6 sm:mb-8">
          <div className="relative">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="type here........"
              className="w-full h-32 sm:h-40 bg-gray-800/60 border border-gray-600 rounded-2xl px-4 sm:px-6 py-3 sm:py-4 text-sm sm:text-base text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-500 transition-all duration-300 pr-12"
            />

            {/* Upward arrow send button */}
            <button
              type="button"
              className="absolute bottom-4 right-4 text-white hover:text-blue-400 focus:outline-none transition-all duration-300 transform hover:scale-125 hover:shadow-[0_0_20px_#3b82f6] focus:shadow-[0_0_25px_#3b82f6] bg-gradient-to-br to-blue-700/30 backdrop-blur-md rounded-full w-12 h-12 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 24 24"
                className="w-6 h-6">
                <path
                  fillRule="evenodd"
                  d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 17.25a.75.75 0 01-1.5 0v-5.19l-1.72 1.72a.75.75 0 11-1.06-1.06l3-3a.75.75 0 011.06 0l3 3a.75.75 0 11-1.06 1.06l-1.72-1.72v5.19z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </motion.div>

        {/* Category buttons - responsive */}

        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.4, ease: "easeOut" }}
          className="flex flex-wrap justify-center gap-2 sm:gap-4 max-w-2xl">
          {["E-commerce App", "Saas Platform", "AI Tool", "Mobile Game"].map(
            (item, index) => (
              <motion.button
                key={item}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1.6 + index * 0.1 }}
                className="bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-gray-600 px-3 sm:px-6 py-2 sm:py-3 text-sm sm:text-base rounded-lg transition-colors">
                {GradientAnimatedText(item)}
              </motion.button>
            )
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default LandingPage;
