
import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, FileText, Image, File } from 'lucide-react';

interface Attachment {
  url: string;
  name: string;
  size: number;
  type: string;
}

interface MessageAttachmentProps {
  attachment: Attachment;
  className?: string;
}

export const MessageAttachment: React.FC<MessageAttachmentProps> = ({
  attachment,
  className = ''
}) => {
  const { url, name, size, type } = attachment;

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isImage = type.startsWith('image/');
  const isPdf = type === 'application/pdf';
  const isDoc = type.includes('word') || type.includes('document');

  const getFileIcon = () => {
    if (isImage) return <Image className="h-4 w-4" />;
    if (isPdf) return <FileText className="h-4 w-4 text-red-600" />;
    if (isDoc) return <FileText className="h-4 w-4 text-blue-600" />;
    return <File className="h-4 w-4" />;
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isImage) {
    return (
      <div className={`max-w-xs ${className}`}>
        <div className="relative group">
          <img
            src={url}
            alt={name}
            className="rounded-lg max-h-48 w-auto object-cover cursor-pointer hover:opacity-95 transition-opacity"
            onClick={() => window.open(url, '_blank')}
          />
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="sm"
              variant="secondary"
              onClick={handleDownload}
              className="h-8 w-8 p-0 bg-black/50 hover:bg-black/70 text-white border-0"
            >
              <Download className="h-3 w-3" />
            </Button>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-1 truncate">{name}</p>
      </div>
    );
  }

  return (
    <div className={`max-w-xs border rounded-lg p-3 bg-gray-50 ${className}`}>
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0">
          {getFileIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
          <p className="text-xs text-gray-500">{formatFileSize(size)}</p>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleDownload}
          className="h-8 w-8 p-0 flex-shrink-0"
        >
          <Download className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
};

export default MessageAttachment;
