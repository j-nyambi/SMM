import { EmailNotificationData, Post, Comment } from '@/types';
import { Timestamp } from 'firebase/firestore';

const formatDate = (date: Timestamp | Date | undefined): string => {
  if (!date) return 'N/A';
  const d = date instanceof Timestamp ? date.toDate() : date;
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getPostPreview = (content: string, maxLength: number = 100): string => {
  if (content.length <= maxLength) return content;
  return content.substring(0, maxLength) + '...';
};

export const emailTemplates = {
  'post-ready-for-approval': (data: EmailNotificationData) => ({
    subject: `New Post Ready for Your Approval`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
          .post-card { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4F46E5; }
          .button { display: inline-block; background-color: #4F46E5; color: white !important; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
          .platforms { display: inline-block; background-color: #E0E7FF; color: #4F46E5; padding: 4px 12px; border-radius: 4px; margin: 4px; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📝 Post Ready for Approval</h1>
          </div>
          <div class="content">
            <p>Hi ${data.recipientName},</p>
            <p>A new post has been submitted and is waiting for your review.</p>

            <div class="post-card">
              <p><strong>Created by:</strong> ${data.post?.creatorName}</p>
              <p><strong>Platforms:</strong> ${data.post?.platforms.map(p => `<span class="platforms">${p}</span>`).join('')}</p>
              <p><strong>Scheduled for:</strong> ${data.post?.scheduledDate ? formatDate(data.post.scheduledDate) : 'Not scheduled'}</p>
              ${data.post?.eventName ? `<p><strong>Event:</strong> ${data.post.eventName}</p>` : ''}
              <div style="margin-top: 15px; padding: 15px; background-color: #f3f4f6; border-radius: 6px;">
                <p style="margin: 0;"><strong>Content Preview:</strong></p>
                <p style="margin-top: 10px;">${getPostPreview(data.post?.content || '')}</p>
              </div>
              ${data.post?.hashtags && data.post.hashtags.length > 0 ? `
                <p style="margin-top: 15px;"><strong>Hashtags:</strong> ${data.post.hashtags.map(tag => `#${tag}`).join(' ')}</p>
              ` : ''}
            </div>

            <center>
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}" class="button">Review Post Now</a>
            </center>

            <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">Please review and approve or reject this post at your earliest convenience.</p>
          </div>
          <div class="footer">
            <p>This is an automated notification from your Social Media Management system.</p>
            <p>You can manage your notification preferences in your account settings.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  'post-approved': (data: EmailNotificationData) => ({
    subject: `✅ Your Post Has Been Approved`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #10B981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
          .post-card { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10B981; }
          .button { display: inline-block; background-color: #10B981; color: white !important; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
          .success-badge { background-color: #D1FAE5; color: #065F46; padding: 6px 12px; border-radius: 4px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Post Approved!</h1>
          </div>
          <div class="content">
            <p>Hi ${data.recipientName},</p>
            <p>Great news! Your post has been <span class="success-badge">APPROVED</span> and is ready for publishing.</p>

            <div class="post-card">
              <p><strong>Approved by:</strong> ${data.actionBy}</p>
              ${data.actionComment ? `
                <div style="margin-top: 15px; padding: 15px; background-color: #f3f4f6; border-radius: 6px;">
                  <p style="margin: 0;"><strong>Feedback:</strong></p>
                  <p style="margin-top: 10px;">${data.actionComment}</p>
                </div>
              ` : ''}
              <p><strong>Content Preview:</strong></p>
              <p style="padding: 15px; background-color: #f3f4f6; border-radius: 6px;">${getPostPreview(data.post?.content || '')}</p>
              ${data.post?.scheduledDate ? `
                <p style="margin-top: 15px;"><strong>Scheduled for:</strong> ${formatDate(data.post.scheduledDate)}</p>
              ` : ''}
            </div>

            <center>
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}" class="button">View Post</a>
            </center>
          </div>
          <div class="footer">
            <p>This is an automated notification from your Social Media Management system.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  'post-rejected': (data: EmailNotificationData) => ({
    subject: `Post Requires Changes`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #EF4444; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
          .post-card { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #EF4444; }
          .button { display: inline-block; background-color: #EF4444; color: white !important; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
          .warning-badge { background-color: #FEE2E2; color: #991B1B; padding: 6px 12px; border-radius: 4px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔄 Changes Requested</h1>
          </div>
          <div class="content">
            <p>Hi ${data.recipientName},</p>
            <p>Your post has been reviewed and <span class="warning-badge">requires some changes</span> before it can be approved.</p>

            <div class="post-card">
              <p><strong>Reviewed by:</strong> ${data.actionBy}</p>
              ${data.actionComment ? `
                <div style="margin-top: 15px; padding: 15px; background-color: #FEF3C7; border-left: 3px solid #F59E0B; border-radius: 6px;">
                  <p style="margin: 0;"><strong>Feedback:</strong></p>
                  <p style="margin-top: 10px; color: #92400E;">${data.actionComment}</p>
                </div>
              ` : ''}
              <p style="margin-top: 15px;"><strong>Your Content:</strong></p>
              <p style="padding: 15px; background-color: #f3f4f6; border-radius: 6px;">${getPostPreview(data.post?.content || '')}</p>
            </div>

            <center>
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}" class="button">Edit Post</a>
            </center>

            <p style="margin-top: 20px; color: #6b7280; font-size: 14px;">Please make the requested changes and resubmit for approval.</p>
          </div>
          <div class="footer">
            <p>This is an automated notification from your Social Media Management system.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  'comment-added': (data: EmailNotificationData) => ({
    subject: `💬 New Comment on Your Post`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #8B5CF6; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
          .comment-card { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #8B5CF6; }
          .button { display: inline-block; background-color: #8B5CF6; color: white !important; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💬 New Comment</h1>
          </div>
          <div class="content">
            <p>Hi ${data.recipientName},</p>
            <p>${data.comment?.userName} left a comment on your post.</p>

            <div class="comment-card">
              <p><strong>Comment by:</strong> ${data.comment?.userName}</p>
              <p><strong>Posted:</strong> ${data.comment?.timestamp ? formatDate(data.comment.timestamp) : 'Just now'}</p>
              <div style="margin-top: 15px; padding: 15px; background-color: #F5F3FF; border-radius: 6px;">
                <p style="margin: 0;">${data.comment?.content}</p>
              </div>
            </div>

            <p><strong>Your Post:</strong></p>
            <p style="padding: 15px; background-color: #f3f4f6; border-radius: 6px;">${getPostPreview(data.post?.content || '')}</p>

            <center>
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}" class="button">View Comment</a>
            </center>
          </div>
          <div class="footer">
            <p>This is an automated notification from your Social Media Management system.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  'weekly-reminder': (data: EmailNotificationData) => ({
    subject: `📅 Weekly Review Reminder - ${data.posts?.length || 0} Posts Pending`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #0EA5E9; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
          .stat-card { background-color: white; padding: 15px; border-radius: 8px; margin: 10px 0; text-align: center; }
          .post-item { background-color: white; padding: 15px; border-radius: 6px; margin: 10px 0; border-left: 3px solid #0EA5E9; }
          .button { display: inline-block; background-color: #0EA5E9; color: white !important; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📅 Weekly Review Reminder</h1>
          </div>
          <div class="content">
            <p>Hi ${data.recipientName},</p>
            <p>Here's your weekly summary of posts awaiting your review:</p>

            <div class="stat-card">
              <h2 style="color: #0EA5E9; margin: 0;">${data.posts?.length || 0}</h2>
              <p style="margin: 5px 0 0 0; color: #6b7280;">Posts Pending Approval</p>
            </div>

            ${data.posts && data.posts.length > 0 ? `
              <div style="margin-top: 20px;">
                <h3>Posts Requiring Your Attention:</h3>
                ${data.posts.slice(0, 5).map(post => `
                  <div class="post-item">
                    <p style="margin: 0;"><strong>${post.creatorName}</strong></p>
                    <p style="margin: 5px 0; color: #6b7280; font-size: 14px;">Created ${formatDate(post.createdAt)}</p>
                    <p style="margin: 10px 0 0 0;">${getPostPreview(post.content, 80)}</p>
                  </div>
                `).join('')}
                ${data.posts.length > 5 ? `<p style="color: #6b7280; font-style: italic;">...and ${data.posts.length - 5} more posts</p>` : ''}
              </div>
            ` : '<p>Great job! No pending posts at the moment.</p>'}

            <center>
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}" class="button">Review Posts</a>
            </center>
          </div>
          <div class="footer">
            <p>This is your weekly reminder email.</p>
            <p>You can adjust the frequency in your notification settings.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  'monthly-reminder': (data: EmailNotificationData) => ({
    subject: `📊 Monthly Summary - ${data.posts?.length || 0} Posts Need Review`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #7C3AED; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
          .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 20px 0; }
          .stat-card { background-color: white; padding: 20px; border-radius: 8px; text-align: center; }
          .button { display: inline-block; background-color: #7C3AED; color: white !important; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📊 Monthly Summary</h1>
          </div>
          <div class="content">
            <p>Hi ${data.recipientName},</p>
            <p>Here's your monthly content review summary:</p>

            <div class="stat-grid">
              <div class="stat-card">
                <h2 style="color: #7C3AED; margin: 0;">${data.posts?.length || 0}</h2>
                <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">Pending Posts</p>
              </div>
              <div class="stat-card">
                <h2 style="color: #10B981; margin: 0;">📅</h2>
                <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">This Month</p>
              </div>
            </div>

            ${data.posts && data.posts.length > 0 ? `
              <p>You have <strong>${data.posts.length}</strong> posts waiting for your review. Don't let them pile up!</p>
            ` : '<p>🎉 Excellent! No pending posts. Keep up the great work!</p>'}

            <center>
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}" class="button">Review Dashboard</a>
            </center>

            <p style="margin-top: 30px; padding: 15px; background-color: #FEF3C7; border-left: 3px solid #F59E0B; border-radius: 6px; font-size: 14px;">
              💡 <strong>Tip:</strong> Regular reviews help maintain content quality and keep your team productive!
            </p>
          </div>
          <div class="footer">
            <p>This is your monthly summary email.</p>
            <p>Manage your notification preferences in settings.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),
};

export const getEmailTemplate = (data: EmailNotificationData) => {
  const template = emailTemplates[data.type];
  if (!template) {
    throw new Error(`Unknown email notification type: ${data.type}`);
  }
  return template(data);
};
