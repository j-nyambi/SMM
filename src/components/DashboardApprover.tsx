
import { Post } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { PostCard } from './PostCard';
import { Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { FilterType } from './DashboardAdmin';

interface DashboardApproverProps {
  stats: {
    title: string;
    value: number;
    filterType: FilterType;
  }[];
  pendingPosts: Post[];
  recentlyReviewed: Post[];
  onPostClick: (post: Post) => void;
  onApprove: (postId: string) => void;
  onReject: (postId: string) => void;
  onFilterClick: (filter: FilterType) => void;
}

const statIcons = {
  'Pending Review': Clock,
  'Approved This Week': CheckCircle,
  'Total Assigned': AlertCircle,
};

const statColors = {
  'Pending Review': 'text-yellow-600',
  'Approved This Week': 'text-green-600',
  'Total Assigned': 'text-blue-600',
};

export function DashboardApprover({ 
  stats,
  pendingPosts,
  recentlyReviewed,
  onPostClick, 
  onApprove, 
  onReject,
  onFilterClick
}: DashboardApproverProps) {

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2>Approval Dashboard</h2>
        <p className="text-muted-foreground">Review and approve assigned posts.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = statIcons[stat.title] || Clock;
          return (
            <Card key={stat.title} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onFilterClick(stat.filterType)}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="mt-2">{stat.value}</p>
                  </div>
                  <Icon className={`h-8 w-8 ${statColors[stat.title] || 'text-gray-500'}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Your Pending Approvals ({pendingPosts.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {pendingPosts.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
              <p className="text-muted-foreground">All caught up! You have no pending approvals.</p>
            </div>
          ) : (
            pendingPosts.map(post => (
              <PostCard 
                key={post.id} 
                post={post} 
                onClick={() => onPostClick(post)}
                showActions
                onApprove={onApprove}
                onReject={onReject}
              />
            ))
          )}
        </CardContent>
      </Card>

      {recentlyReviewed.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recently Reviewed by You</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentlyReviewed.map(post => (
              <PostCard 
                key={post.id} 
                post={post} 
                onClick={() => onPostClick(post)}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

    