
import { SafeHtml } from "@/components/ui/SafeHtml";

interface PreviewContentProps {
  title: string;
  content: string;
}

export const PreviewContent = ({ title, content }: PreviewContentProps) => {
  return (
    <div className="prose max-w-none">
      <h1>{title}</h1>
      <SafeHtml 
        content={content || ""} 
        options={{
          allowedTags: ['p', 'br', 'strong', 'em', 'b', 'i', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'a'],
          allowedAttributes: ['href', 'target', 'rel', 'class']
        }}
      />
    </div>
  );
};
