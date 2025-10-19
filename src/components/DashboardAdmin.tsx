import { Post } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { PostCard } from './PostCard';
import { Calendar, CheckCircle, Clock, FileText, TrendingUp } from 'lucide-react';
import { Button } from './ui/button';

export type FilterType = 'posts-this-week' | 'pending-approvals' | 'approved' | 'published' | 'total-assigned';

interface DashboardAdminProps {
  stats: {
    title: string;
    value: number;
    filterType: FilterType;
  }[];
  pendingPosts: Post[];
  upcomingPosts: Post[];
  recentPosts: Post[];
  onPostClick: (post: Post) => void;
  onCreatePost: () => void;
  onFilterClick: (filter: FilterType) => void;
}

const statIcons = {
  'Posts This Week': FileText,
  'Pending Approvals': Clock,
  'Approved': CheckCircle,
  'Published': TrendingUp,
};

const statColors = {
  'Posts This Week': 'text-blue-600',
  'Pending Approvals': 'text-yellow-600',
  'Approved': 'text-green-600',
  'Published': 'text-purple-600',
};

export function DashboardAdmin({ 
  stats,
  pendingPosts,
  upcomingPosts,
  recentPosts,
  onPostClick, 
  onCreatePost,
  onFilterClick
}: DashboardAdminProps) {

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2>Dashboard</h2>
          <p className="text-muted-foreground">Welcome back! Here's your overview.</p>
        </div>
        <Button onClick={onCreatePost}>
          Create New Post
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = statIcons[stat.title] || FileText;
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Pending Approvals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingPosts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No pending approvals
              </p>
            ) : (
              pendingPosts.map(post => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  onClick={() => onPostClick(post)}
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Scheduled Posts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingPosts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No upcoming posts
              </p>
            ) : (
              upcomingPosts.map(post => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  onClick={() => onPostClick(post)}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentPosts.map(post => (
            <PostCard 
              key={post.id} 
              post={post} 
              onClick={() => onPostClick(post)}
            />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
