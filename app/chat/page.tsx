"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import ReportCard from "../../components/ui/ReportCard";
import ProgressBar from "../../components/ui/ProgressBar";
import { FloatingNav } from "../../components/ui/FloatingNav";
import {
  Trash,
  Send,
  Plus,
  MessageSquare,
  ArrowLeftToLine,
  ArrowRightToLine,
  UserRound,
  LogOut,
} from "lucide-react";
import Image from "next/image";
import profile from "../../public/image.png";
import proBg from "../../public/proBg.png";
import AIResponseRenderer from "../../components/ui/AIResponseRenderer";
import { ChatService, ChatMessage, ChatSession, DBChatSession } from "../../lib/services/chat-service";

type ProviderRole = "user" | "assistant" | "system";
interface ProviderMessage {
  role: ProviderRole;
  content: string;
  roleContext?: string; // which persona generated/asked the message
}
interface AIChatRequest {
  messages: ProviderMessage[];
  activeRole: string;
  isRoleSwitch: boolean;
}
interface AIChatResponse {
  content: string;
  provider: string;
  confidence: number;
}

interface AITitleResponse {
  title: string;
}

function normalizeForProvider(
  msgs: Array<ChatMessage | ProviderMessage>
): ProviderMessage[] {
  const ALLOWED: ProviderRole[] = ["user", "assistant", "system"];
  return msgs
    .map((m) => {
      const role: ProviderRole = ALLOWED.includes(m.role as ProviderRole)
        ? (m.role as ProviderRole)
        : "user";
      const content =
        (m as ChatMessage).content ?? (m as ProviderMessage).content ?? "";
      const roleContext =
        (m as ChatMessage).activeRole ??
        (m as ProviderMessage).roleContext ??
        undefined;

      return {
        role, // we still send 'system' here; provider will remap to 'user'
        content: typeof content === "string" ? content : String(content ?? ""),
        roleContext,
      } as ProviderMessage;
    })
    .filter((m) => m.content.trim().length > 0);
}

export default function ChatPage() {
  const router = useRouter();
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>("");
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true); // Start closed on mobile
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const titleRequestedRef = useRef<Set<string>>(new Set());
  const [proUser, setProUser] = useState(false);
  const [activeRole, setActiveRole] = useState("idea_validator");
  const [isRoleSwitch, setIsRoleSwitch] = useState(false);

  const currentSession = chatSessions.find(
    (session) => session.id === currentSessionId
  );
  const messages = useMemo(
    () => currentSession?.messages || [],
    [currentSession]
  );

  // Load chat sessions on component mount
  useEffect(() => {
    loadChatSessions();
  }, []);

  const loadChatSessions = async () => {
    try {
      setIsLoading(true);
      const dbSessions = await ChatService.getChatSessions();
      
      if (dbSessions.length > 0) {
        // Convert DB sessions to frontend format
        const sessions: ChatSession[] = [];
        
        for (const dbSession of dbSessions) {
          const sessionData = await ChatService.getChatSession(dbSession._id);
          if (sessionData) {
            const session = ChatService.convertDBSessionToFrontend(
              sessionData.session,
              sessionData.messages
            );
            sessions.push(session);
          }
        }
        
        setChatSessions(sessions);
        
        // Set the first session as current if no current session
        if (!currentSessionId && sessions.length > 0) {
          setCurrentSessionId(sessions[0].id);
        }
      } else {
        // Create a default session if no sessions exist
        await createNewChat();
      }
    } catch (error) {
      console.error('Error loading chat sessions:', error);
      // Create a default session on error
      await createNewChat();
    } finally {
      setIsLoading(false);
    }
  };

  const createNewChat = async () => {
    if (!proUser) {
      router.push("/pricing");
      return;
    }

    try {
      const newDBSession = await ChatService.createChatSession("New Chat", activeRole);
      
      if (newDBSession) {
        const newSession: ChatSession = {
          id: newDBSession._id,
          title: newDBSession.title,
          messages: [
            {
              id: "1",
              role: "assistant",
              content: "Hello! I'm your AI assistant. How can I help you today?",
              timestamp: new Date(),
              activeRole: activeRole,
            },
          ],
          timestamp: newDBSession.createdAt,
          activeRole: newDBSession.activeRole,
        };

        setChatSessions((prev) => [newSession, ...prev]);
        setCurrentSessionId(newSession.id);
      }
    } catch (error) {
      console.error('Error creating new chat:', error);
    }
  };

  const selectChatSession = (sessionId: string) => {
    setCurrentSessionId(sessionId);
  };

  const dynamicTitle = async (messages: ChatMessage): Promise<string> => {
    const userMsg = messages.content;
    try {
      const response = await fetch("/api/ai-title", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userMsg }),
      });
      const data: AITitleResponse = await response.json();
      console.log("checking data in page.tsx", data);
      return data.title;
    } catch (error) {
      console.error("error in dynamicTitle", error);
      return "Error generating title";
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isTyping || !currentSessionId) return;

    // Prepare the user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue.trim(),
      timestamp: new Date(),
      activeRole: activeRole,
    };

    // Compute messages for request *now* to avoid stale state after setState
    const requestMessagesBase: ChatMessage[] = [
      ...(currentSession?.messages ?? []),
      userMessage,
    ];

    // Optimistically update UI
    setChatSessions((prev) =>
      prev.map((session) =>
        session.id === currentSessionId
          ? {
              ...session,
              messages: [...session.messages, userMessage],
            }
          : session
      )
    );

    // Save user message to database
    try {
      await ChatService.addMessage(
        currentSessionId,
        userMessage.content,
        userMessage.role,
        userMessage.activeRole
      );
    } catch (error) {
      console.error('Error saving user message:', error);
    }

    // Generate title only once for a new chat, without delaying response
    if (
      currentSession?.title === "New Chat" &&
      !titleRequestedRef.current.has(currentSessionId)
    ) {
      titleRequestedRef.current.add(currentSessionId);
      console.log("📝 Generating title for new chat:", {
        sessionId: currentSessionId,
        userMessage: userMessage.content.substring(0, 100) + "...",
        timestamp: new Date().toISOString()
      });
      
      (async () => {
        try {
          const generatedTitle = await dynamicTitle(userMessage);
          console.log("✅ Title generated successfully:", {
            sessionId: currentSessionId,
            title: generatedTitle,
            timestamp: new Date().toISOString()
          });
          
          // Update title in database
          await ChatService.updateSessionTitle(currentSessionId, generatedTitle);
          
          setChatSessions((prev) =>
            prev.map((session) =>
              session.id === currentSessionId
                ? { ...session, title: generatedTitle }
                : session
            )
          );
        } catch (error) {
          console.error("❌ Title generation failed:", {
            sessionId: currentSessionId,
            error: error instanceof Error ? error.message : String(error),
            timestamp: new Date().toISOString()
          });
          // ignore title errors silently to avoid impacting chat flow
        }
      })();
    }

    setInputValue("");
    setIsTyping(true); // ✅ show typing immediately

    // Build safe API payload
    const requestBody: AIChatRequest = {
      messages: normalizeForProvider(requestMessagesBase).map((m) => ({
        // Providers will treat 'system' as 'user' internally when needed
        role: m.role,
        content: m.content,
        roleContext: m.roleContext,
      })),
      activeRole,
      isRoleSwitch,
    };

    // Log the request being sent
    console.log("🚀 Sending AI Chat Request:", {
      requestBody,
      timestamp: new Date().toISOString(),
      sessionId: currentSessionId,
      messageCount: requestMessagesBase.length
    });

    try {
      // ⛳ NOTE: ensure this endpoint exists; in Next.js, prefer an API route like `/api/ai-chat`
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data: AIChatResponse = await response.json();
      
      // Log the AI response
      console.log("🤖 AI Response Received:", {
        response: data,
        status: response.status,
        timestamp: new Date().toISOString(),
        sessionId: currentSessionId,
        provider: data.provider,
        confidence: data.confidence,
        contentLength: data.content?.length || 0
      });

      if (!response.ok) {
        console.error("API Error:", response.status, data);
        throw new Error(
          `API error: ${response.status} - ${data?.content || "Unknown error"}`
        );
      }

      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: "assistant",
        content:
          data.content ||
          "I apologize, but I couldn't generate a response. Please try again.",
        timestamp: new Date(),
        activeRole: activeRole,
      };

      // Save AI message to database
      try {
        await ChatService.addMessage(
          currentSessionId,
          assistantMessage.content,
          assistantMessage.role,
          assistantMessage.activeRole
        );
      } catch (error) {
        console.error('Error saving AI message:', error);
      }

      setChatSessions((prev) =>
        prev.map((session) =>
          session.id === currentSessionId
            ? {
                ...session,
                messages: [...session.messages, assistantMessage],
              }
            : session
        )
      );
    } catch (error) {
      console.error("error in chat: ", error);

      let errorMessage = "Unexpected error occurred.";

      if (
        error instanceof TypeError &&
        String(error.message || "").includes("fetch")
      ) {
        errorMessage =
          "Network error. Please check your connection and try again.";
      } else if (
        error instanceof Error &&
        String(error.message || "").includes("API error")
      ) {
        errorMessage =
          "AI service is temporarily unavailable. Please try again later.";
      } else if (error instanceof Error && error.message) {
        errorMessage = `Unexpected error: ${error.message}`;
      } else {
        errorMessage = `Unexpected error: ${String(error)}`;
      }

      const errMessage: ChatMessage = {
        id: Date.now().toString(),
        role: "assistant",
        content: errorMessage,
        timestamp: new Date(),
        activeRole: activeRole,
      };

      // Save error message to database
      try {
        await ChatService.addMessage(
          currentSessionId,
          errMessage.content,
          errMessage.role,
          errMessage.activeRole
        );
      } catch (error) {
        console.error('Error saving error message:', error);
      }

      setChatSessions((prev) =>
        prev.map((session) =>
          session.id === currentSessionId
            ? {
                ...session,
                messages: [...session.messages, errMessage],
              }
            : session
        )
      );
    } finally {
      setIsTyping(false); // ✅ always clear typing
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const deleteChatSession = async (sessionId: string) => {
    try {
      const success = await ChatService.deleteChatSession(sessionId);
      
      if (success) {
        setChatSessions((prev) => {
          const index = prev.findIndex((s) => s.id === sessionId);
          if (index === -1) return prev; // no session found

          const updated = prev.filter((s) => s.id !== sessionId);

          // If deleting the current session
          if (currentSessionId === sessionId) {
            if (updated[index]) {
              // If there is a session after this one → open it
              setCurrentSessionId(updated[index].id);
            } else if (updated.length > 0) {
              // If there is no "after", but there are sessions before → open the last one
              setCurrentSessionId(updated[updated.length - 1].id);
            } else {
              // If no sessions left → create a new one
              createNewChat();
            }
          }

          return updated;
        });
      }
    } catch (error) {
      console.error('Error deleting chat session:', error);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex h-screen bg-radial-[at_25%_25%] from-[#010831] to-black to-75% text-white items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
          <p className="mt-4 text-lg">Loading your chats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-radial-[at_25%_25%] from-[#010831] to-black to-75%  text-white ">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "w-60" : "w-0"
        } backdrop-blur-md border-r border-white/20 transition-all duration-300 overflow-hidden flex flex-col h-full`}>
        {/* 1. Header Container */}
        <div className="p-3 border-b border-white/20 flex items-center justify-between flex-shrink-0">
          <h2 className="text-lg font-semibold">021 AI</h2>
          <button onClick={() => setSidebarOpen(false)} className="">
            <ArrowLeftToLine className="h-5 w-5 text-white/70 group-hover:text-white transition-colors duration-200" />
          </button>
        </div>

        {/* 2. New Chat Button Container */}
        <div className="flex justify-center p-4 flex-shrink-0">
          <button
            onClick={createNewChat}
            className="group relative w-50 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-full 
         bg-white/10 backdrop-blur-xl border border-white/20 
         hover:bg-white/20 hover:border-white/30 
         transition-all duration-300 ease-out
         shadow-lg shadow-black/10
         before:absolute before:inset-0 before:rounded-full 
         before:bg-gradient-to-r before:from-white/20 before:via-transparent before:to-white/20 
         before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300
         after:absolute after:inset-0 after:rounded-full 
         after:bg-gradient-to-t after:from-transparent after:via-white/5 after:to-white/20
         after:pointer-events-none">
            <Plus className="h-5 w-5 -mr-1.5 relative z-10 group-hover:scale-110 transition-transform duration-200" />
            <span className="relative z-10">New Chat</span>
            <div className="absolute inset-0 rounded-full border border-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="absolute inset-0.5 rounded-full bg-gradient-to-t from-transparent to-white/10 pointer-events-none" />
          </button>
        </div>

        {/* 3. Chat Session Container */}
        <div className="flex-shrink-0 h-48 overflow-hidden">
          <div className="p-3 h-full">
            <div className="h-full overflow-y-auto space-y-2 custom-scrollbar">
              {chatSessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => selectChatSession(session.id)}
                  className={`group relative w-full text-left rounded-2xl transition-all duration-200 ease-out overflow-hidden
    ${
      currentSessionId === session.id
        ? `bg-pink-800/12 backdrop-blur-xl border border-white/25 shadow-lg shadow-white/5
           before:absolute before:inset-0 before:rounded-2xl before:bg-gradient-to-r 
           before:from-white/8 before:via-white/3 before:to-white/8 before:pointer-events-none
           after:absolute after:inset-px after:rounded-2xl after:bg-gradient-to-b 
           after:from-white/8 after:to-transparent after:pointer-events-none`
        : `bg-white/4 backdrop-blur-md border border-white/8 
           hover:bg-white/8 hover:border-white/15 hover:shadow-md hover:shadow-white/3
           hover:before:opacity-100 before:absolute before:inset-0 before:rounded-2xl 
           before:bg-gradient-to-r before:from-transparent before:via-white/3 before:to-transparent
           before:opacity-0 before:transition-opacity before:duration-200 before:pointer-events-none`
    }`}>
                  <div className="relative z-10 p-3 ">
                    <div className="flex items-center gap-3">
                      <div className="relative flex-shrink-0 ">
                        <MessageSquare className="h-4 w-4 text-white/50 group-hover:text-white/70 transition-colors duration-200" />
                        {currentSessionId === session.id && (
                          <div className="absolute inset-0 bg-white/15 rounded-full blur-sm -z-10"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 ">
                        <div
                          className={`font-medium text-xs transition-colors duration-200 truncate ${
                            currentSessionId === session.id
                              ? "text-white"
                              : "text-white/80 group-hover:text-white/95"
                          }`}>
                          {session.title}
                        </div>
                      </div>
                      {currentSessionId === session.id && (
                        <div className="flex-shrink-0 w-1.5 h-1.5 bg-white/70 rounded-full"></div>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // stop from also selecting the chat
                          deleteChatSession(session.id);
                        }}>
                        <Trash className="h-4 w-4 text-white/60 hover:text-red-500/60" />
                      </button>
                    </div>
                  </div>
                  {currentSessionId === session.id && (
                    <div className="absolute inset-0 rounded-2xl border border-white/15 pointer-events-none"></div>
                  )}
                  <div className="absolute inset-0 rounded-2xl border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Report Container */}
        <div className="flex-1 p-3 min-h-0 border-y-2 border-gray-700">
          <div className="grid grid-cols-2 grid-rows-2 gap-1 h-full items-center justify-center">
            <ReportCard
              title="Executive"
              percentage={75}
              buttonText="Unlock CEO"
            />
            <ReportCard
              title="Finance"
              percentage={89}
              buttonText="Unlock CFO"
            />
            <ReportCard
              title="Marketing"
              percentage={70}
              buttonText="Unlock CMO"
            />
            <ReportCard
              title="Technology"
              percentage={100}
              buttonText="Unlock CTO"
            />
          </div>
        </div>

        {/* 5. Switch to Pro Button */}
        <div className="flex-shrink-0 p-3">
          <button className="group relative w-full h-12 overflow-hidden rounded-2xl backdrop-blur-xl border border-purple-400/4 hover:border-purple-300/60 hover:scale-[1.02] hover:shadow-2xl active:scale-[0.98] transition-all duration-300 ease-out shadow-lg shadow-purple-500/15 hover:shadow-purple-400/25 before:absolute before:inset-0 before:rounded-2xl before:bg-gradient-to-r before:from-transparent before:via-white/15 before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-500 after:absolute after:inset-px after:rounded-2xl after:bg-gradient-to-b after:from-white/10 after:to-transparent after:pointer-events-none">
            <div className="absolute inset-0 rounded-2xl overflow-hidden">
              <Image
                src={proBg}
                alt="Premium background"
                fill
                className="object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/30 via-indigo-500/20 to-purple-800/30 group-hover:from-purple-500/40 group-hover:via-indigo-400/30 group-hover:to-purple-700/40 transition-all duration-300 z-10"></div>
            </div>
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 ease-in-out z-20"></div>
            <div className="relative z-30 flex items-center justify-center gap-2">
              <svg
                className="h-5 w-5 text-purple-200 group-hover:text-white group-hover:rotate-12 group-hover:scale-110 transition-transform duration-300"
                fill="currentColor"
                viewBox="0 0 24 24">
                <path d="M5 16L3 6l5.5 4L12 4l3.5 6L21 6l-2 10H5zm2.7-2h8.6l.9-4.4L14 12l-2-4-2 4-3.2-2.4L7.7 14z" />
              </svg>
              <span className="font-bold text-sm tracking-wide bg-gradient-to-r from-purple-100 to-indigo-100 bg-clip-text text-transparent group-hover:from-white group-hover:to-purple-100 transition-all duration-300 font-serif drop-shadow-sm">
                SWITCH TO PRO
              </span>
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-purple-300 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-opacity duration-300"></div>
              <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-indigo-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-opacity duration-500"></div>
            </div>
            <div className="absolute inset-0 rounded-2xl border border-purple-200/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10"></div>
            <div className="absolute inset-1 rounded-2xl bg-gradient-to-t from-purple-400/10 to-indigo-200/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10"></div>
          </button>
        </div>

        {/* 6. Profile + Logout */}
        <div className="flex-shrink-0 p-3">
          <div className="flex gap-2">
            <div className="flex-1 flex items-center gap-2 h-14 bg-white/8 backdrop-blur-xl border border-white/20 rounded-2xl px-3 py-2 hover:bg-white/12 hover:border-white/30 transition-all duration-300 shadow-lg shadow-black/5 relative overflow-hidden before:absolute before:inset-0 before:rounded-2xl before:bg-gradient-to-r before:from-white/5 before:via-transparent before:to-white/15 before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300 after:absolute after:inset-px after:rounded-2xl after:bg-gradient-to-b after:from-white/8 after:to-transparent after:pointer-events-none">
              <div className="relative flex-shrink-0">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/20 to-purple-500/20 blur-sm"></div>
                <Image
                  className="h-9 w-9 rounded-full relative z-10 border border-white/25"
                  src={profile}
                  alt="profile"
                />
                <div className="absolute inset-0 rounded-full border border-white/30 opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <div className="flex-1 min-w-0 relative z-10">
                <p className="text-white text-xs font-medium leading-tight">
                  Divyanshu Singh
                </p>
                <p className="text-white/50 text-xs leading-tight">Free tier</p>
              </div>
              <div className="absolute inset-1 rounded-2xl bg-gradient-to-t from-transparent via-transparent to-white/3 pointer-events-none"></div>
            </div>

            <button
              className="group relative flex justify-center items-center w-10 h-14 rounded-2xl 
     bg-gradient-to-br from-red-500/15 via-pink-500/10 to-purple-600/15 
     backdrop-blur-xl border border-white/20
     hover:from-red-400/25 hover:via-pink-400/20 hover:to-purple-500/25
     hover:border-white/35 hover:scale-[1.02]
     active:scale-[0.98]
     transition-all duration-200 ease-out
     shadow-lg hover:shadow-xl
     before:absolute before:inset-0 before:rounded-2xl 
     before:bg-gradient-to-t before:to-white/8
     before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-200
     after:absolute after:inset-px after:rounded-2xl 
     after:bg-gradient-to-b before:from-white/5 after:to-transparent after:pointer-events-none">
              <LogOut className="h-4 w-4 text-white/70 group-hover:text-white group-hover:rotate-6 transition-transform duration-200 relative z-10" />
              <div className="absolute inset-0 rounded-2xl border border-white/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
              <div className="absolute inset-1 rounded-2xl bg-gradient-to-t from-transparent to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
            </button>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="backdrop-blur-md border-b border-white/20 px-6 py-3">
          <div className="flex items-center gap-4">
            {!sidebarOpen && (
              <button onClick={() => setSidebarOpen(true)}>
                <ArrowRightToLine className="h-5 w-5 text-white/70 group-hover:text-white transition-colors duration-200" />
              </button>
            )}

            <div className="rounded-full flex items-center justify-center text-white">
              <UserRound />
            </div>

            <div>
              <h1 className="text-xl font-semibold">Idea Validator</h1>
            </div>

            {/* Mobile role selector */}
            <div className="md:hidden">
              <select 
                value={activeRole}
                onChange={(e) => {
                  setActiveRole(e.target.value);
                  setIsRoleSwitch(true);
                }}
                className="bg-transparent border border-white/20 rounded px-2 py-1 text-sm"
              >
                <option value="idea_validator">Idea Validator</option>
                <option value="ceo">CEO</option>
                <option value="cfo">CFO</option>
                <option value="cto">CTO</option>
                <option value="cmo">CMO</option>
              </select>
            </div>

            {/* Push progress bar to the end */}
            <div className="ml-auto w-64 hidden md:block">
              <ProgressBar percentage={60} />
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 px-6 py-4 overflow-y-auto relative">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}>
                <div
                  className={`flex max-w-full items-start gap-3 ${
                    message.role === "user" ? "flex-row-reverse" : ""
                  }`}>
                  <div
                    className={`rounded-2xl px-3 py-2 backdrop-blur-md ${
                      message.role === "user"
                        ? "bg-white/10 border border-white/10 max-w-xl"
                        : "max-w-4xl"
                    } text-white break-words text-wrap bg-clip-padding backdrop-filter backdrop-blur-xl bg-opacity-60`}>
                    <div className="whitespace-pre-wrap text-xs/5">
                      <AIResponseRenderer content={message.content} />
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-start gap-3">
                  <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-3 shadow-sm backdrop-blur-md">
                    <div className="flex items-center gap-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                        <div
                          className="w-2 h-2 bg-white rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}></div>
                        <div
                          className="w-2 h-2 bg-white rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}></div>
                      </div>
                      <span className="text-xs text-white/70">
                        Assistant is thinking...
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* FloatingNav placed here */}
          <div className="absolute top-4 right-4">
            <FloatingNav 
              handleRoleChange={(role) => {
                if (role?.name) {
                  setActiveRole(role.name.toLowerCase());
                  setIsRoleSwitch(true);
                }
              }}
              activeRoleName={activeRole}
            />
          </div>
        </div>

        {/* Input Area */}
        <div className="backdrop-blur-md px-6 py-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-end gap-3">
              <div className="flex-1 relative">
                <div
                  className="relative rounded-2xl bg-transparent backdrop-blur-xl border-2 border-white/20 
                        shadow-lg shadow-black/10 
                        before:absolute before:inset-0 before:rounded-2xl 
                        before:pointer-events-none
                        after:absolute after:inset-px after:rounded-2xl 
                        after:pointer-events-none
                        hover:border-white/30 hover:bg-white/8 transition-all duration-300">
                  <textarea
                    placeholder="Type your message here..."
                    className="w-full min-h-[60px] max-h-32 resize-none bg-transparent px-4 py-3 pr-14 
                       text-white placeholder-white/60 focus:outline-none relative z-10
                       scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/20"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isTyping}
                  />

                  <button
                    onClick={handleSendMessage}
                    disabled={!inputValue.trim() || isTyping}
                    className="absolute right-2 bottom-2 group
                       bg-gradient-to-r from-black/80 to-black/80 backdrop-blur-sm
                       hover:from-blue-400/90 hover:to-blue-500/90 
                       disabled:from-white/10 disabled:to-white/5 disabled:cursor-not-allowed 
                       rounded-full h-10 w-10 flex items-center justify-center
                       border border-white/20 hover:border-white/40
                       transition-all duration-200 ease-out
                       shadow-md hover:shadow-lg hover:scale-105
                       before:absolute before:inset-0 before:rounded-xl 
                       before:bg-gradient-to-t before:from-transparent before:to-white/10 
                       before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-200">
                    <Send
                      className="h-4 w-4 text-white group-disabled:text-white/40 
                            group-hover:translate-x-0.5 group-hover:-translate-y-0.5 
                            transition-transform duration-200 stroke-[3]"
                    />
                    <div
                      className="absolute inset-0 rounded-xl border border-white/30 opacity-0 
                            group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
                    />
                  </button>

                  <div className="absolute inset-px rounded-2xl bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
