"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface AIResponseRendererProps {
  content: string;
}

export default function AIResponseRenderer({ content }: AIResponseRendererProps) {
  return (
    <div className="prose prose-sm sm:prose-base lg:prose-lg max-w-none prose-invert dark:prose-invert prose-headings:text-gray-100 prose-p:text-gray-200 prose-li:marker:text-gray-300">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
