import React, { useState } from 'react';
import { Typography, Button } from 'antd';

const { Paragraph, Text } = Typography;

export interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!content) {
    return <Text type="secondary" className={className}>无内容</Text>;
  }

  // Simple markdown parser for basic features
  const parseMarkdown = (text: string) => {
    // Headers
    text = text.replace(/^### (.*$)/gm, '<h3 style="font-size: 18px; font-weight: 600; margin: 1em 0 0.5em;">$1</h3>');
    text = text.replace(/^## (.*$)/gm, '<h2 style="font-size: 20px; font-weight: 600; margin: 1em 0 0.5em;">$1</h2>');
    text = text.replace(/^# (.*$)/gm, '<h1 style="font-size: 24px; font-weight: 600; margin: 1em 0 0.5em;">$1</h1>');

    // Bold
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Italic
    text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Code
    text = text.replace(/`(.*?)`/g, '<code style="background: #f5f5f5; padding: 2px 4px; border-radius: 3px; font-family: monospace;">$1</code>');

    // Links
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" style="color: #1890ff;">$1</a>');

    // Line breaks
    text = text.replace(/\n\n/g, '</p><p>');
    text = '<p>' + text + '</p>';

    return text;
  };

  // Check if content contains markdown syntax
  const hasMarkdown = /[#*`\[\]()_-]/.test(content);

  // If no markdown detected, show as plain text
  if (!hasMarkdown) {
    return (
      <div className={className}>
        <Paragraph style={{ whiteSpace: 'pre-wrap' }}>
          {content}
        </Paragraph>
      </div>
    );
  }

  return (
    <div className={className}>
      <div style={{ position: 'relative' }}>
        {!isExpanded && content.length > 300 && (
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 80,
              background: 'linear-gradient(to top, white, transparent)',
              pointerEvents: 'none',
              zIndex: 10
            }}
          />
        )}
        <div
          style={{
            maxHeight: !isExpanded && content.length > 300 ? 160 : 'none',
            overflow: 'hidden'
          }}
        >
          <Paragraph
            dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
            style={{ marginBottom: 16 }}
          />
        </div>
        {content.length > 300 && (
          <Button
            type="link"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{ padding: 0, height: 'auto' }}
          >
            {isExpanded ? '收起' : '展开更多'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default MarkdownRenderer;