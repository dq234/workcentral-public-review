import React, { useMemo } from 'react';

interface MentionHandlerProps {
  content: string;
  onMentionClick?: (userId: string) => void;
}

export const MentionHandler: React.FC<MentionHandlerProps> = ({ content, onMentionClick }) => {
  const processedContent = useMemo(() => {
    // Simple @mention detection and processing
    const mentionRegex = /@(\w+)/g;
    const parts = content.split(mentionRegex);
    
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        // This is a mention (every odd index after split)
        return (
          <span
            key={index}
            className="bg-primary/10 text-primary px-1 rounded cursor-pointer hover:bg-primary/20"
            onClick={() => onMentionClick?.(part)}
          >
            @{part}
          </span>
        );
      }
      return part;
    });
  }, [content, onMentionClick]);

  return <span>{processedContent}</span>;
};

export const extractMentions = (content: string): string[] => {
  const mentionRegex = /@(\w+)/g;
  const mentions: string[] = [];
  let match;
  
  while ((match = mentionRegex.exec(content)) !== null) {
    mentions.push(match[1]);
  }
  
  return mentions;
};