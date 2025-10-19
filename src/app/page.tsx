
"use client";
import { useState, useMemo, useEffect } from 'react';
import { User, Post, Comment, UserRole, PostStatus, PlanningStage } from '../types';
import { LoginPage } from '../components/LoginPage';
import { TopBar } from '../components/TopBar';
import { DashboardAdmin, FilterType } from '../components/DashboardAdmin';
import { DashboardApprover } from '../components/DashboardApprover';
import { ContentCalendar } from '../components/ContentCalendar';
import { KanbanBoard } from '../components/KanbanBoard';
import { PostCreationDialog, PostFormData } from '../components/PostCreationDialog';
import { PostDetailView } from '../components/PostDetailView';
import { ApprovalQueue } from '../components/ApprovalQueue';
import { UserManagement } from '../components/UserManagement';
import { Button } from '../components/ui/button';
import { Toaster, toast } from 'sonner';
import { ProfilePage } from '../components/ProfilePage';
import { SettingsPage } from '../components/SettingsPage';
import { FilteredPostsView } from '../components/FilteredPostsView';
import { Planning } from '../components/Planning';
import {
  LayoutDashboard,
  Calendar,
  Clock,
  Users,
  FileText,
  Kanban,
  Lightbulb,
} from 'lucide-react';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, doc, serverTimestamp, Timestamp, arrayUnion, addDoc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';

export type View = 'dashboard' | 'calendar' | 'kanban' | 'approval-queue' | 'post-detail' | 'user-management' | 'profile' | 'settings' | 'filtered-posts' | 'planning';

export default function App() {
  // --- HOOKS ---
  const { firestore, auth, user: firebaseUser, isUserLoading } = useFirebase();

  // Firebase data subscriptions
  const usersRef = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);
  const { data: users, isLoading: usersLoading } = useCollection<User>(usersRef);

  const postsRef = useMemoFirebase(() => firestore ? collection(firestore, 'posts') : null, [firestore]);
  const { data: posts, isLoading: postsLoading } = useCollection<Post>(postsRef);

  const commentsRef = useMemoFirebase(() => firestore ? collection(firestore, 'comments') : null, [firestore]);
  const { data: comments, isLoading: commentsLoading } = useCollection<Comment>(commentsRef);

  // UI state
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterType | null>(null);


  const activeUser = useMemo(() => {
    if (!firebaseUser || !users) return null;
    return users.find(u => u.id === firebaseUser.uid) || null;
  }, [firebaseUser, users]);

  const approvalQueuePosts = useMemo(() => {
    if (!posts || !activeUser) return [];
    if (activeUser.role === 'admin') {
        return posts.filter(p => p.status === 'pending');
    }
    if (activeUser.role === 'approver') {
        return posts.filter(p => p.status === 'pending' && p.assignedApprovers.includes(activeUser.id));
    }
    return [];
  }, [posts, activeUser]);
  
  const loading = isUserLoading || usersLoading || postsLoading || commentsLoading;

  const dashboardData = useMemo(() => {
    if (!posts || !activeUser) return null;

    const getTimestamp = (date: any): number => {
        if (!date) return 0;
        if (date instanceof Timestamp) return date.toMillis();
        if (date instanceof Date) return date.getTime();
        return 0;
    };

    if (activeUser.role === 'admin' || activeUser.role === 'creator') {
      const allPosts = (activeUser.role === 'creator') 
        ? posts.filter(p => p.creatorId === activeUser.id) 
        : posts;

      const pendingPosts = allPosts.filter(p => p.status === 'pending');
      const upcomingPosts = allPosts
        .filter(p => p.status === 'approved' && p.scheduledDate && getTimestamp(p.scheduledDate) > Date.now())
        .sort((a, b) => getTimestamp(a.scheduledDate) - getTimestamp(b.scheduledDate))
        .slice(0, 5);
      const recentPosts = [...allPosts]
        .sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt))
        .slice(0, 5);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const stats = [
        { title: 'Posts This Week', value: allPosts.filter(p => p.createdAt && getTimestamp(p.createdAt) > weekAgo.getTime()).length, filterType: 'posts-this-week' as FilterType },
        { title: 'Pending Approvals', value: pendingPosts.length, filterType: 'pending-approvals' as FilterType },
        { title: 'Approved', value: allPosts.filter(p => p.status === 'approved').length, filterType: 'approved' as FilterType },
        { title: 'Published', value: allPosts.filter(p => p.status === 'published').length, filterType: 'published' as FilterType },
      ];
      return { stats, pendingPosts, upcomingPosts, recentPosts };
    }

    if (activeUser.role === 'approver') {
      const assignedPosts = posts.filter(p => p.assignedApprovers.includes(activeUser.id));
      const pendingPosts = assignedPosts.filter(p => p.status === 'pending');
      const recentlyReviewed = assignedPosts
        .filter(p => p.status !== 'pending' && p.status !== 'draft')
        .sort((a, b) => {
            const aLastAction = a.approvalHistory.length > 0 ? a.approvalHistory[a.approvalHistory.length - 1] : null;
            const bLastAction = b.approvalHistory.length > 0 ? b.approvalHistory[b.approvalHistory.length - 1] : null;
            if (!aLastAction) return 1;
            if (!bLastAction) return -1;
            return getTimestamp(bLastAction.timestamp) - getTimestamp(a.timestamp);
        })
        .slice(0, 5);

       const weekAgo = new Date();
       weekAgo.setDate(weekAgo.getDate() - 7);
       const stats = [
         { title: 'Pending Review', value: pendingPosts.length, filterType: 'pending-approvals' as FilterType },
         { title: 'Approved This Week', value: assignedPosts.filter(p => p.status === 'approved' && p.approvalHistory.some(h => h.userId === activeUser.id && h.action === 'approved' && getTimestamp(h.timestamp) > weekAgo.getTime())).length, filterType: 'approved' as FilterType },
         { title: 'Total Assigned', value: assignedPosts.length, filterType: 'total-assigned' as FilterType },
       ];
      return { stats, pendingPosts, recentlyReviewed };
    }

    return null;
  }, [posts, activeUser]);
  
  const filteredPosts = useMemo(() => {
    if (!posts || !activeUser || !activeFilter) return [];
  
    const getTimestamp = (date: any): number => {
      if (!date) return 0;
      if (date instanceof Timestamp) return date.toMillis();
      if (date instanceof Date) return date.getTime();
      return 0;
    };
  
    const userPosts = (activeUser.role === 'creator')
      ? posts.filter(p => p.creatorId === activeUser.id)
      : (activeUser.role === 'approver')
      ? posts.filter(p => p.assignedApprovers.includes(activeUser.id))
      : posts;
  
    switch (activeFilter) {
      case 'posts-this-week':
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return userPosts.filter(p => p.createdAt && getTimestamp(p.createdAt) > weekAgo.getTime());
      case 'pending-approvals':
        return userPosts.filter(p => p.status === 'pending');
      case 'approved':
        return userPosts.filter(p => p.status === 'approved');
      case 'published':
        return userPosts.filter(p => p.status === 'published');
      case 'total-assigned':
        return userPosts;
      default:
        return [];
    }
  }, [posts, activeUser, activeFilter]);
  
  const handleFilterClick = (filterType: FilterType) => {
    setActiveFilter(filterType);
    setCurrentView('filtered-posts');
  };

  const pendingCount = useMemo(() => {
    if (!posts || !activeUser) return 0;
    if (activeUser.role === 'admin') {
      return posts.filter(p => p.status === 'pending').length;
    }
    if (activeUser.role === 'approver') {
      return posts.filter(p => p.status === 'pending' && p.assignedApprovers.includes(activeUser.id)).length;
    }
    return 0; // Creators don't see an approval queue count
  }, [posts, activeUser]);

  const planningPostsForKanban = useMemo(() => {
    if (!posts || !activeUser) return [];
    if (activeUser.role !== 'admin' && activeUser.role !== 'creator') return [];
    
    return posts.filter(p => {
        const isOwner = p.creatorId === activeUser.id;
        const isAdmin = activeUser.role === 'admin';
        return (isOwner || isAdmin) && p.planningStage;
    });
  }, [posts, activeUser]);



  // --- LOADING & AUTH GUARDS ---
  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!activeUser || !posts || !comments) { // Guard against null data after loading
    return <LoginPage />;
  }

  // --- HANDLERS & RENDER LOGIC ---
  const handleCreatePost = async (data: PostFormData) => {
    if (!firestore || !activeUser) return;

    const newPost: Omit<Post, 'id' | 'timestamp'> & { timestamp?: any } = {
      ...data,
      status: 'draft',
      planningStage: 'idea',
      creatorId: activeUser.id,
      creatorName: activeUser.name,
      createdAt: serverTimestamp() as any, 
      approvalHistory: [],
    };
    
    try {
      await addDoc(collection(firestore, 'posts'), newPost);
      setIsCreateDialogOpen(false);
      toast.success('Idea created successfully!');
    } catch (error) {
      console.error("Error creating post:", error);
      toast.error("Failed to create post.");
    }
  };

  const handleEditPost = async (data: PostFormData) => {
    if (!editingPost || !firestore) return;

    const updatedPostData: Partial<Post> = {
      ...data,
    };
    
    try {
      await updateDoc(doc(firestore, 'posts', editingPost.id), updatedPostData);
      setEditingPost(null);
      setIsCreateDialogOpen(false);
      toast.success('Post updated.');
    } catch (error) {
      console.error("Error updating post:", error);
      toast.error("Failed to update post.");
    }
  };

  const handleApprove = async (postId: string) => {
    if (!firestore || !activeUser || !posts) return;
    const postToUpdate = posts.find(p => p.id === postId);
    if (!postToUpdate) return;

    const newHistoryEntry = {
      userId: activeUser.id,
      userName: activeUser.name,
      action: 'approved' as const,
      timestamp: Timestamp.now(),
    };
    
    const allApprovers = postToUpdate.assignedApprovers;
    const currentApprovals = postToUpdate.approvalHistory.filter(h => h.action === 'approved').map(h => h.userId);
    const newApprovals = [...new Set([...currentApprovals, activeUser.id])];
    
    const allHaveApproved = allApprovers.every(approverId => newApprovals.includes(approverId));

    try {
      await updateDoc(doc(firestore, 'posts', postId), {
        status: allHaveApproved ? 'approved' : 'pending',
        approvalHistory: arrayUnion(newHistoryEntry),
      });
      toast.success(allHaveApproved ? 'Final approval complete! Post is now approved.' : 'Post approved by you!');
    } catch (error) {
      console.error("Error approving post:", error);
      toast.error("Failed to approve post.");
    }
  };

  const handleReject = async (postId: string, comment?: string) => {
    if (!firestore || !activeUser || !posts) return;
    
    const newHistoryEntry: any = {
      userId: activeUser.id,
      userName: activeUser.name,
      action: 'rejected' as const,
      timestamp: Timestamp.now(),
    };

    if (comment) {
      newHistoryEntry.comment = comment;
    }

    const dbUpdate: any = {
        status: 'draft',
        planningStage: 'idea',
        approvalHistory: arrayUnion(newHistoryEntry)
    };

    try {
      await updateDoc(doc(firestore, 'posts', postId), dbUpdate);
      toast.success('Post rejected and moved back to Ideas.');
    } catch (error) {
      console.error("Error rejecting post:", error);
      toast.error("Failed to reject post.");
    }
  };


  const handleDeletePost = async (postId: string) => {
    if(!firestore) return;
    try {
      await deleteDoc(doc(firestore, 'posts', postId));
      setSelectedPost(null);
      setCurrentView('dashboard');
      toast.success('Post deleted');
    } catch (error) {
      console.error("Error deleting post:", error);
      toast.error("Failed to delete post.");
    }
  };

  const handleAddComment = async (postId: string, content: string, parentId?: string) => {
    if (!firestore || !activeUser) return;
    const newCommentData: Omit<Comment, 'id' | 'timestamp'> & { timestamp?: any; parentId?: string } = { postId, userId: activeUser.id, userName: activeUser.name, content, timestamp: serverTimestamp() as any };
    if (parentId) {
      newCommentData.parentId = parentId;
    }

    try {
      await addDoc(collection(firestore, 'comments'), newCommentData);
    } catch(error) {
      console.error("Error adding comment:", error);
      toast.error("Failed to add comment.");
    }
  };

  const handlePostClick = (post: Post) => {
    setSelectedPost(post);
    setCurrentView('post-detail');
  };

  const handleAddUser = async (userData: Omit<User, 'id' | 'email'> & { email: string; password?: string }) => {
    if (!firestore || !auth || !userData.password) {
        toast.error('Password is required when adding a new user.');
        return;
    }
    
    try {
      // Create user in Firebase Auth
      // NOTE: This creates the user but does not sign them in, which is the correct behavior for an admin panel.
      const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
      const newAuthUser = userCredential.user;

      // Create user document in Firestore
      const newUserDoc = {
        id: newAuthUser.uid,
        name: userData.name,
        email: userData.email,
        role: userData.role,
      };

      await setDoc(doc(firestore, 'users', newAuthUser.uid), newUserDoc);

      toast.success('User added successfully!');
    } catch (error: any) {
      console.error("Error adding user:", error);
      let message = "Failed to add user.";
      if (error.code === 'auth/email-already-in-use') {
        message = "This email is already in use by another account.";
      } else if (error.code === 'auth/weak-password') {
        message = "The password is too weak. It should be at least 6 characters.";
      }
      toast.error(message);
    }
  };


  const handleRemoveUser = async (userId: string) => {
    if(!firestore) return;
    try {
      // Note: This only removes the user from the Firestore collection.
      // For a production app, you would also need to delete the user from Firebase Auth,
      // which is a privileged operation typically done from a backend server.
      await deleteDoc(doc(firestore, 'users', userId));
      toast.success('User removed from collection. (Auth user not deleted in this demo)');
    } catch (error) {
      console.error("Error removing user:", error);
      toast.error("Failed to remove user.");
    }
  };

  const handleUpdateUserRole = async (userId: string, role: UserRole) => {
    if(!firestore) return;
    try {
      await updateDoc(doc(firestore, 'users', userId), { role });
      toast.success('User role updated');
    } catch (error) {
      console.error("Error updating user role:", error);
      toast.error("Failed to update role.");
    }
  };

  const handleUpdateUser = async (updatedUser: User) => {
    if(!firestore) return;
    try {
      await updateDoc(doc(firestore, 'users', updatedUser.id), updatedUser);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile.");
    }
  };

  const handlePlanningStageChange = async (postId: string, newStage: PlanningStage) => {
    if (!firestore || !posts) return;

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const updates: Partial<Post> = {
        planningStage: newStage,
    };
    
    if (newStage === 'ready-for-approval') {
        if (!post.assignedApprovers || post.assignedApprovers.length === 0) {
            toast.error('Cannot submit for approval. Please assign at least one approver by editing the post.');
            // Revert the UI optimistic update if possible or just don't make the DB call
            // For simplicity, we just show an error here.
            return;
        }
        updates.status = 'pending';
    } else if (post.status === 'pending') { 
        // If a post is dragged out of 'ready-for-approval' while pending, revert to draft
        updates.status = 'draft';
    }
    
    try {
      await updateDoc(doc(firestore, 'posts', postId), updates);
      const stageLabels: Record<PlanningStage, string> = {
          'idea': 'Ideas',
          'in-progress': 'In Progress',
          'ready-to-schedule': 'Content Complete',
          'ready-for-approval': 'Ready for Approval',
      };
      toast.success(`Post moved to ${stageLabels[newStage]}`);
    } catch (error) {
      console.error("Error updating post stage:", error);
      toast.error("Failed to move post.");
    }
  };
  
  const openCreateDialog = () => {
    setEditingPost(null);
    setIsCreateDialogOpen(true);
  }
  
  const openEditDialog = (post: Post) => {
    setEditingPost(post);
    setIsCreateDialogOpen(true);
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'approver', 'creator'] },
    { id: 'planning', label: 'Planning', icon: Lightbulb, roles: ['admin', 'creator'] },
    { id: 'kanban', label: 'Kanban Board', icon: Kanban, roles: ['admin', 'creator'] },
    { id: 'calendar', label: 'Calendar', icon: Calendar, roles: ['admin', 'creator', 'approver'] },
    { id: 'approval-queue', label: 'Approval Queue', icon: Clock, roles: ['admin', 'approver'] },
    { id: 'user-management', label: 'User Management', icon: Users, roles: ['admin'] },
  ];

  const filteredNavItems = navItems.filter(item => 
    activeUser && item.roles.includes(activeUser.role)
  );

  const navigateTo = (view: View) => {
    setCurrentView(view);
    setSelectedPost(null);
  };


  return (
    <div className="h-screen flex flex-col bg-background text-foreground font-body">
      <Toaster position="top-right" />
      <TopBar currentUser={{ name: activeUser.name, role: activeUser.role }} notificationCount={pendingCount} onLogout={() => auth.signOut()} onNavigate={navigateTo} />
      
      <div className="flex-1 flex overflow-hidden">
        <div className="w-64 border-r bg-card flex flex-col">
          <nav className="flex-1 p-4 space-y-1">
            {filteredNavItems.map(item => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <Button key={item.id} variant={isActive ? 'secondary' : 'ghost'} className="w-full justify-start" onClick={() => setCurrentView(item.id as View)}>
                  <Icon className="h-4 w-4 mr-3" />
                  {item.label}
                  {item.id === 'approval-queue' && pendingCount > 0 && (
                    <span className="ml-auto bg-destructive text-destructive-foreground rounded-full px-2 py-0.5 text-xs">
                      {pendingCount}
                    </span>
                  )}
                </Button>
              );
            })}
          </nav>

          {(activeUser.role === 'admin' || activeUser.role === 'creator') && (
            <div className="p-4 border-t">
              <Button className="w-full" onClick={openCreateDialog}>
                <FileText className="h-4 w-4 mr-2" />
                Create Post
              </Button>
            </div>
          )}
        </div>

        <main className="flex-1 overflow-y-auto">
          {currentView === 'dashboard' && (activeUser.role === 'admin' || activeUser.role === 'creator') && dashboardData && (
            <DashboardAdmin stats={dashboardData.stats!} pendingPosts={dashboardData.pendingPosts!} upcomingPosts={dashboardData.upcomingPosts!} recentPosts={dashboardData.recentPosts!} onPostClick={handlePostClick} onCreatePost={openCreateDialog} onFilterClick={handleFilterClick} />
          )}

          {currentView === 'dashboard' && activeUser.role === 'approver' && dashboardData && (
            <DashboardApprover stats={dashboardData.stats!} pendingPosts={dashboardData.pendingPosts!} recentlyReviewed={dashboardData.recentlyReviewed!} onPostClick={handlePostClick} onApprove={handleApprove} onReject={handleReject} onFilterClick={handleFilterClick} />
          )}

          {currentView === 'kanban' && (
            <KanbanBoard posts={planningPostsForKanban} onPostClick={handlePostClick} onPlanningStageChange={handlePlanningStageChange} onCreatePost={openCreateDialog} currentUserId={activeUser.id} />
          )}

          {currentView === 'planning' && (
            <Planning />
          )}

          {currentView === 'calendar' && posts && (
            <ContentCalendar posts={posts} onPostClick={handlePostClick} userRole={activeUser.role} currentUserId={activeUser.id} />
          )}

          {currentView === 'approval-queue' && posts && (
             <ApprovalQueue posts={approvalQueuePosts} onPostClick={handlePostClick} onApprove={handleApprove} onReject={handleReject} />
          )}
          
          {currentView === 'filtered-posts' && activeFilter && (
            <FilteredPostsView
              posts={filteredPosts}
              filterType={activeFilter}
              onPostClick={handlePostClick}
              onBack={() => setCurrentView('dashboard')}
            />
          )}

          {currentView === 'post-detail' && selectedPost && comments && (
            <PostDetailView post={selectedPost} comments={comments.filter(c => c.postId === selectedPost.id)} currentUser={activeUser} onClose={() => navigateTo('dashboard')} onApprove={handleApprove} onReject={handleReject} onEdit={(post) => openEditDialog(post as Post)} onDelete={handleDeletePost} onAddComment={(content, parentId) => handleAddComment(selectedPost.id, content, parentId)} />
          )}

          {currentView === 'user-management' && users && (
            <UserManagement users={users} onAddUser={handleAddUser} onRemoveUser={handleRemoveUser} onUpdateUserRole={handleUpdateUserRole} />
          )}

          {currentView === 'profile' && activeUser && (
            <ProfilePage user={activeUser} onUpdateUser={handleUpdateUser} onBack={() => navigateTo('dashboard')} />
          )}

          {currentView === 'settings' && (
             <SettingsPage onBack={() => navigateTo('dashboard')} />
          )}
        </main>
      </div>

      {users && <PostCreationDialog open={isCreateDialogOpen} onClose={() => { setIsCreateDialogOpen(false); setEditingPost(null); }} onSubmit={editingPost ? handleEditPost : handleCreatePost} users={users} editData={editingPost ? { id: editingPost.id, content: editingPost.content, platforms: editingPost.platforms, scheduledDate: editingPost.scheduledDate, eventName: editingPost.eventName || '', assignedApprovers: editingPost.assignedApprovers, images: editingPost.images, hashtags: editingPost.hashtags } : undefined} />}
    </div>
  );
}
