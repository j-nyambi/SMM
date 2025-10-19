import { Post } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { PostCard } from './PostCard';
import { Button } from './ui/button';
import { ArrowLeft } from 'lucide-react';
import { FilterType } from './DashboardAdmin';

interface FilteredPostsViewProps {
  posts: Post[];
  filterType: FilterType;
  onPostClick: (post: Post) => void;
  onBack: () => void;
}

const filterTitles: Record<FilterType, string> = {
  'posts-this-week': 'Posts This Week',
  'pending-approvals': 'Pending Approvals',
  'approved': 'Approved Posts',
  'published': 'Published Posts',
  'total-assigned': 'Total Assigned Posts',
};

export function FilteredPostsView({ posts, filterType, onPostClick, onBack }: FilteredPostsViewProps) {
  const title = filterTitles[filterType] || 'Filtered Posts';

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2>{title}</h2>
          <p className="text-muted-foreground">Showing {posts.length} posts</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-3">
          {posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No posts found for this filter.</p>
            </div>
          ) : (
            posts.map(post => (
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
  );
}
