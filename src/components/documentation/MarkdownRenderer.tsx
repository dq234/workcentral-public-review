import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { cn } from '@/lib/utils';

interface MarkdownRendererProps {
  content: string;
  className?: string;
  enableCodeHighlight?: boolean;
  enableGfm?: boolean;
}

export function MarkdownRenderer({ 
  content, 
  className,
  enableCodeHighlight = true,
  enableGfm = true 
}: MarkdownRendererProps) {
  const plugins = [];
  const rehypePlugins = [];

  if (enableGfm) {
    plugins.push(remarkGfm);
  }

  if (enableCodeHighlight) {
    rehypePlugins.push(rehypeHighlight);
  }

  return (
    <div className={cn(
      "prose prose-lg max-w-none dark:prose-invert",
      "prose-headings:scroll-m-20 prose-headings:tracking-tight",
      "prose-h1:text-2xl prose-h1:font-bold prose-h1:mb-4",
      "prose-h2:text-xl prose-h2:font-semibold prose-h2:mb-3 prose-h2:mt-6",
      "prose-h3:text-lg prose-h3:font-medium prose-h3:mb-2 prose-h3:mt-4",
      "prose-p:mb-4 prose-p:leading-7",
      "prose-ul:ml-6 prose-ol:ml-6",
      "prose-li:mb-1",
      "prose-code:relative prose-code:rounded prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5",
      "prose-code:text-sm prose-code:font-mono",
      "prose-pre:overflow-x-auto prose-pre:rounded-lg prose-pre:bg-muted prose-pre:p-4",
      "prose-blockquote:border-l-4 prose-blockquote:border-border prose-blockquote:pl-4",
      "prose-blockquote:italic prose-blockquote:text-muted-foreground",
      "prose-table:w-full prose-table:border-collapse",
      "prose-th:border prose-th:border-border prose-th:px-4 prose-th:py-2 prose-th:text-left",
      "prose-td:border prose-td:border-border prose-td:px-4 prose-td:py-2",
      "prose-a:text-primary prose-a:no-underline hover:prose-a:underline",
      "prose-img:rounded-md prose-img:shadow-sm",
      className
    )}>
      <ReactMarkdown
        remarkPlugins={plugins}
        rehypePlugins={rehypePlugins}
        components={{
          h1: ({ children }) => (
            <h1 className="text-2xl font-bold tracking-tight mb-4 mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xl font-semibold tracking-tight mb-3 mt-6 border-b border-border pb-2">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-medium tracking-tight mb-2 mt-4">
              {children}
            </h3>
          ),
          code: ({ children, ...props }: any) => {
            const inline = !props.className;
            if (inline) {
              return (
                <code
                  className="relative rounded bg-muted px-1.5 py-0.5 font-mono text-sm"
                  {...props}
                >
                  {children}
                </code>
              );
            }
            return (
              <code className="font-mono text-sm" {...props}>
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="overflow-x-auto rounded-lg bg-muted p-4 mb-4">
              {children}
            </pre>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-border pl-4 italic text-muted-foreground my-4">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto my-4">
              <table className="w-full border-collapse border border-border">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-border px-4 py-2 text-left font-semibold bg-muted/50">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-border px-4 py-2">
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}