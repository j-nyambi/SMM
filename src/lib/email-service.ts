import { EmailNotificationData, EmailNotificationType, Post, Comment, User } from '@/types';

export const sendEmailNotification = async (data: EmailNotificationData): Promise<boolean> => {
  try {
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error('Failed to send email notification:', error);
    return false;
  }
};

// Helper function to send email when a post is ready for approval
export const notifyApproversPostReady = async (
  post: Post,
  approvers: User[]
): Promise<void> => {
  const promises = approvers
    .filter(approver => approver.emailNotifications?.postReadyForApproval !== false)
    .map(approver =>
      sendEmailNotification({
        type: 'post-ready-for-approval',
        to: approver.email,
        recipientName: approver.name,
        post,
      })
    );

  await Promise.all(promises);
};

// Helper function to notify creator when post is approved
export const notifyCreatorPostApproved = async (
  post: Post,
  creator: User,
  approver: User,
  comment?: string
): Promise<void> => {
  if (creator.emailNotifications?.postApproved === false) return;

  await sendEmailNotification({
    type: 'post-approved',
    to: creator.email,
    recipientName: creator.name,
    post,
    actionBy: approver.name,
    actionComment: comment,
  });
};

// Helper function to notify creator when post is rejected
export const notifyCreatorPostRejected = async (
  post: Post,
  creator: User,
  reviewer: User,
  comment?: string
): Promise<void> => {
  if (creator.emailNotifications?.postRejected === false) return;

  await sendEmailNotification({
    type: 'post-rejected',
    to: creator.email,
    recipientName: creator.name,
    post,
    actionBy: reviewer.name,
    actionComment: comment,
  });
};

// Helper function to notify when a comment is added
export const notifyCommentAdded = async (
  post: Post,
  comment: Comment,
  recipients: User[]
): Promise<void> => {
  const promises = recipients
    .filter(user => user.emailNotifications?.commentAdded !== false)
    .filter(user => user.id !== comment.userId) // Don't notify the commenter
    .map(user =>
      sendEmailNotification({
        type: 'comment-added',
        to: user.email,
        recipientName: user.name,
        post,
        comment,
      })
    );

  await Promise.all(promises);
};

// Helper function to send weekly reminders
export const sendWeeklyReminders = async (
  approvers: User[],
  pendingPostsByApprover: Map<string, Post[]>
): Promise<void> => {
  const promises = approvers
    .filter(approver => approver.emailNotifications?.weeklyDigest !== false)
    .filter(approver => pendingPostsByApprover.has(approver.id))
    .map(approver =>
      sendEmailNotification({
        type: 'weekly-reminder',
        to: approver.email,
        recipientName: approver.name,
        posts: pendingPostsByApprover.get(approver.id) || [],
      })
    );

  await Promise.all(promises);
};

// Helper function to send monthly reminders
export const sendMonthlyReminders = async (
  approvers: User[],
  pendingPostsByApprover: Map<string, Post[]>
): Promise<void> => {
  const promises = approvers
    .filter(approver => approver.emailNotifications?.monthlyDigest !== false)
    .filter(approver => pendingPostsByApprover.has(approver.id))
    .map(approver =>
      sendEmailNotification({
        type: 'monthly-reminder',
        to: approver.email,
        recipientName: approver.name,
        posts: pendingPostsByApprover.get(approver.id) || [],
      })
    );

  await Promise.all(promises);
};
