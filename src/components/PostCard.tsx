import { useState } from 'react';
import { Post } from '../types';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, CheckCircle, Clock, XCircle, FileText, Image as ImageIcon, Instagram, Facebook, Twitter, Linkedin } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ImageViewer } from './ImageViewer';
import { Timestamp } from 'firebase/firestore';
import { getEventColor } from '../lib/colorUtils';

interface PostCardProps {
  post: Post;
  onClick?: () => void;
  showActions?: boolean;
  onApprove?: (postId: string) => void;
  onReject?: (postId: string) => void;
}

const statusConfig = {
  draft: { color: 'bg-gray-500', label: 'Draft', icon: FileText },
  pending: { color: 'bg-yellow-500', label: 'Pending Approval', icon: Clock },
  approved: { color: 'bg-green-500', label: 'Approved', icon: CheckCircle },
  rejected: { color: 'bg-red-500', label: 'Rejected', icon: XCircle },
  published: { color: 'bg-blue-500', label: 'Published', icon: CheckCircle },
};

const platformIcons = {
  instagram: <Instagram className="h-4 w-4 text-pink-600" />,
  facebook: <Facebook className="h-4 w-4 text-blue-600" />,
  twitter: <Twitter className="h-4 w-4 text-sky-500" />,
  linkedin: <Linkedin className="h-4 w-4 text-blue-700" />,
};

const formatDate = (timestamp: Timestamp | Date) => {
  if (!timestamp) return 'N/A';
  const date = (timestamp as Timestamp).toDate ? (timestamp as Timestamp).toDate() : (timestamp as Date);
  return date.toLocaleDateString();
};

export function PostCard({ post, onClick, showActions, onApprove, onReject }: PostCardProps) {
  const status = statusConfig[post.status];
  const StatusIcon = status.icon;
  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const handleImageClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    setSelectedImageIndex(index);
    setImageViewerOpen(true);
  };

  return (
    <>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onClick}>
        <CardContent className="p-4">
          <div className="flex gap-3">
            {post.images.length > 0 && (
              <div
                className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-muted cursor-pointer hover:opacity-80 transition-opacity"
                onClick={(e) => handleImageClick(e, 0)}
              >
                <ImageWithFallback
                  src={post.images[0]} 
                alt="Post preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          {post.images.length === 0 && (
            <div className="w-20 h-20 rounded-lg flex-shrink-0 bg-muted flex items-center justify-center">
              <ImageIcon className="h-8 w-8 text-muted-foreground" />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <Badge variant="secondary" className={`${status.color} text-white`}>
                <StatusIcon className="h-3 w-3 mr-1" />
                {status.label}
              </Badge>
              <div className="flex gap-2 text-muted-foreground">
                {post.platforms.map(platform => (
                  <span key={platform} title={platform}>
                    {platformIcons[platform]}
                  </span>
                ))}
              </div>
            </div>
            
            <p className="text-sm line-clamp-2 mb-2">
              {post.content}
            </p>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>{post.creatorName}</span>
              {post.scheduledDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(post.scheduledDate)}
                </span>
              )}
              {post.eventName && (
                 <Badge variant="outline" className={`text-xs ${getEventColor(post.eventName).background} ${getEventColor(post.eventName).text} ${getEventColor(post.eventName).border}`}>
                    {post.eventName}
                 </Badge>
              )}
            </div>
            
            {showActions && (post.status === 'pending') && (
              <div className="flex gap-2 mt-3">
                <Button 
                  size="sm" 
                  variant="default"
                  className="bg-green-600 hover:bg-green-700"
                  onClick={(e) => {
                    e.stopPropagation();
                    onApprove?.(post.id);
                  }}
                >
                  Approve
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReject?.(post.id);
                  }}
                >
                  Reject
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>

    <ImageViewer
      images={post.images}
      initialIndex={selectedImageIndex}
      open={imageViewerOpen}
      onClose={() => setImageViewerOpen(false)}
    />
    </>
  );
}
