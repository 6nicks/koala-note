'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

// Dynamically import markdown preview to avoid SSR issues
const MarkdownPreview = dynamic(
  () => import('@uiw/react-markdown-preview').then((mod) => mod.default),
  { ssr: false }
);

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export default function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!content) {
    return <p className={`text-gray-500 ${className}`}>无内容</p>;
  }

  // Check if content contains markdown syntax
  const hasMarkdown = /[#*`\[\]()_-]/.test(content);

  // If no markdown detected, show as plain text
  if (!hasMarkdown) {
    return (
      <div className={className}>
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="relative">
        {!isExpanded && content.length > 300 && (
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent pointer-events-none z-10"></div>
        )}
        <div className={`${!isExpanded && content.length > 300 ? 'max-h-40 overflow-hidden' : ''} markdown-preview`}>
          <MarkdownPreview
            source={content}
            style={{ backgroundColor: 'transparent' }}
          />
        </div>
        {content.length > 300 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-blue-600 hover:text-blue-800 text-sm mt-2"
          >
            {isExpanded ? '收起' : '展开更多'}
          </button>
        )}
      </div>
    </div>
  );
}