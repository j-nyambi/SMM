/**
 * INTEGRATION EXAMPLE
 *
 * This file shows how to integrate email notifications into your existing page.tsx
 * Copy the relevant sections into your actual page.tsx file
 */

import {
  notifyApproversPostReady,
  notifyCreatorPostApproved,
  notifyCreatorPostRejected,
  notifyCommentAdded,
} from '@/lib/email-service';

// ============================================
// 1. WHEN A POST IS SUBMITTED FOR APPROVAL
// ============================================
const handleSubmitPostForApproval = async (postId: string) => {
  // Your existing code to update post status
  await updateDoc(doc(firestore, 'posts', postId), {
    status: 'pending',
    timestamp: serverTimestamp(),
  });

  // NEW: Send email to approvers
  const post = posts.find(p => p.id === postId);
  if (post) {
    const assignedApprovers = users.filter(u =>
      post.assignedApprovers.includes(u.id)
    );
    await notifyApproversPostReady(post, assignedApprovers);
  }

  toast.success('Post submitted for approval and approvers notified!');
};

// ============================================
// 2. WHEN AN APPROVER APPROVES A POST
// ============================================
const handleApprove = async (postId: string, comment?: string) => {
  if (!firestore || !activeUser) return;

  try {
    const postRef = doc(firestore, 'posts', postId);
    await updateDoc(postRef, {
      status: 'approved',
      approvalHistory: arrayUnion({
        userId: activeUser.id,
        userName: activeUser.name,
        action: 'approved',
        timestamp: serverTimestamp(),
        comment: comment || '',
      }),
    });

    // NEW: Send email to creator
    const post = posts.find(p => p.id === postId);
    const creator = users.find(u => u.id === post?.creatorId);

    if (post && creator) {
      await notifyCreatorPostApproved(post, creator, activeUser, comment);
    }

    toast.success('Post approved and creator notified!');
  } catch (error) {
    console.error('Error approving post:', error);
    toast.error('Failed to approve post');
  }
};

// ============================================
// 3. WHEN AN APPROVER REJECTS A POST
// ============================================
const handleReject = async (postId: string, reason: string) => {
  if (!firestore || !activeUser) return;

  try {
    const postRef = doc(firestore, 'posts', postId);
    await updateDoc(postRef, {
      status: 'rejected',
      approvalHistory: arrayUnion({
        userId: activeUser.id,
        userName: activeUser.name,
        action: 'rejected',
        timestamp: serverTimestamp(),
        comment: reason,
      }),
    });

    // NEW: Send email to creator
    const post = posts.find(p => p.id === postId);
    const creator = users.find(u => u.id === post?.creatorId);

    if (post && creator) {
      await notifyCreatorPostRejected(post, creator, activeUser, reason);
    }

    toast.success('Post rejected and creator notified!');
  } catch (error) {
    console.error('Error rejecting post:', error);
    toast.error('Failed to reject post');
  }
};

// ============================================
// 4. WHEN SOMEONE ADDS A COMMENT
// ============================================
const handleAddComment = async (postId: string, content: string, parentId?: string) => {
  if (!firestore || !activeUser) return;

  try {
    const commentData = {
      postId,
      userId: activeUser.id,
      userName: activeUser.name,
      userAvatar: activeUser.avatar,
      content,
      timestamp: serverTimestamp(),
      ...(parentId && { parentId }),
    };

    const commentRef = await addDoc(collection(firestore, 'comments'), commentData);

    // NEW: Send email notifications
    const post = posts.find(p => p.id === postId);
    if (post) {
      const creator = users.find(u => u.id === post.creatorId);

      // Get all users who have commented on this post
      const postComments = comments.filter(c => c.postId === postId);
      const commenters = users.filter(u =>
        postComments.some(c => c.userId === u.id)
      );

      // Combine creator and commenters, remove duplicates
      const recipients = [creator, ...commenters].filter((user, index, self) =>
        user && self.findIndex(u => u?.id === user.id) === index
      ) as User[];

      await notifyCommentAdded(post, {
        id: commentRef.id,
        ...commentData,
      } as Comment, recipients);
    }

    toast.success('Comment added and participants notified!');
  } catch (error) {
    console.error('Error adding comment:', error);
    toast.error('Failed to add comment');
  }
};

// ============================================
// 5. WHEN CREATING A NEW POST
// ============================================
const handleCreatePost = async (formData: PostFormData) => {
  if (!firestore || !activeUser) return;

  try {
    const postData = {
      content: formData.content,
      platforms: formData.platforms,
      status: formData.status, // If 'pending', send notifications
      planningStage: formData.planningStage,
      creatorId: activeUser.id,
      creatorName: activeUser.name,
      createdAt: serverTimestamp(),
      scheduledDate: formData.scheduledDate,
      eventName: formData.eventName,
      assignedApprovers: formData.assignedApprovers,
      images: formData.images,
      hashtags: formData.hashtags,
      approvalHistory: [],
    };

    const postRef = await addDoc(collection(firestore, 'posts'), postData);

    // NEW: If submitting for approval, notify approvers
    if (formData.status === 'pending') {
      const assignedApprovers = users.filter(u =>
        formData.assignedApprovers.includes(u.id)
      );
      await notifyApproversPostReady({
        id: postRef.id,
        ...postData,
      } as Post, assignedApprovers);

      toast.success('Post created and approvers notified!');
    } else {
      toast.success('Post created successfully!');
    }
  } catch (error) {
    console.error('Error creating post:', error);
    toast.error('Failed to create post');
  }
};

// ============================================
// 6. DEFAULT EMAIL PREFERENCES FOR NEW USERS
// ============================================
const handleCreateUser = async (userData: any) => {
  if (!firestore) return;

  try {
    const userDoc = {
      ...userData,
      // NEW: Add default email notification preferences
      emailNotifications: {
        postReadyForApproval: true,
        postApproved: true,
        postRejected: true,
        commentAdded: true,
        weeklyDigest: true,
        monthlyDigest: true,
      },
    };

    await setDoc(doc(firestore, 'users', userData.id), userDoc);
    toast.success('User created successfully!');
  } catch (error) {
    console.error('Error creating user:', error);
    toast.error('Failed to create user');
  }
};

/**
 * SUMMARY:
 *
 * To integrate email notifications:
 *
 * 1. Import the email service functions at the top of your page.tsx
 * 2. Add the email notification calls after your existing Firestore operations
 * 3. Make sure to pass the correct data (post, users, comments)
 * 4. Handle errors appropriately
 * 5. Update toast messages to mention that users were notified
 * 6. Add default email preferences when creating new users
 *
 * The email service will:
 * - Check user preferences before sending
 * - Use beautiful HTML templates
 * - Handle errors gracefully
 * - Log all activity for debugging
 */
