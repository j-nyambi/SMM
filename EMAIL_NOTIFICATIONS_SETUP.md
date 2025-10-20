# Email Notifications Setup Guide

This guide will help you set up email notifications for your Social Media Management app.

## Overview

The email notification system supports:
- ✅ Post ready for approval notifications (sent to approvers)
- ✅ Post approved notifications (sent to creators)
- ✅ Post rejected notifications (sent to creators)
- ✅ Comment added notifications (sent to post creators and participants)
- ✅ Weekly digest reminders
- ✅ Monthly digest reminders

## Setup Steps

### 1. Get a Resend API Key

1. Go to [Resend.com](https://resend.com) and sign up for a free account
2. Verify your email address
3. Go to API Keys section
4. Create a new API key
5. Copy the API key (it starts with `re_`)

### 2. Configure Environment Variables

Add the following to your `.env.local` file:

```bash
# Resend API Key
RESEND_API_KEY=re_your_api_key_here

# Email settings
EMAIL_FROM="Your App Name <noreply@yourdomain.com>"

# App URL (for email links)
NEXT_PUBLIC_APP_URL=http://localhost:9002
```

**Important Notes:**
- For production, replace the EMAIL_FROM with your verified domain
- You need to verify your domain in Resend to send from custom email addresses
- For development, you can use the default: `onboarding@resend.dev`

### 3. Domain Verification (Production Only)

For production use:
1. Go to Resend Dashboard → Domains
2. Add your domain (e.g., `yourdomain.com`)
3. Add the DNS records provided by Resend
4. Wait for verification (usually takes a few minutes)
5. Update `EMAIL_FROM` in your environment variables

### 4. Update Firestore User Documents

Add email notification preferences to existing users:

```javascript
// Default preferences (all enabled)
emailNotifications: {
  postReadyForApproval: true,
  postApproved: true,
  postRejected: true,
  commentAdded: true,
  weeklyDigest: true,
  monthlyDigest: true,
}
```

You can update this in the Firebase Console or through your app's user management.

## Usage

### Sending Notifications in Your Code

The email notification system is already integrated into the main app. Here's how it works:

#### 1. Post Ready for Approval
When a post status changes to 'pending', approvers receive an email:

```typescript
import { notifyApproversPostReady } from '@/lib/email-service';

// After creating/updating a post to 'pending'
await notifyApproversPostReady(post, approvers);
```

#### 2. Post Approved
When an approver approves a post:

```typescript
import { notifyCreatorPostApproved } from '@/lib/email-service';

await notifyCreatorPostApproved(post, creator, approver, optionalComment);
```

#### 3. Post Rejected
When an approver rejects a post:

```typescript
import { notifyCreatorPostRejected } from '@/lib/email-service';

await notifyCreatorPostRejected(post, creator, reviewer, reasonComment);
```

#### 4. Comment Added
When someone comments on a post:

```typescript
import { notifyCommentAdded } from '@/lib/email-service';

// Notify creator and other participants
await notifyCommentAdded(post, comment, [creator, ...otherParticipants]);
```

## Scheduled Reminders

For weekly and monthly reminders, you'll need to set up a cron job or scheduled task.

### Option 1: Using Vercel Cron Jobs

Create `/src/app/api/cron/send-reminders/route.ts`:

```typescript
import { NextResponse } from 'next/server';
import { sendWeeklyReminders, sendMonthlyReminders } from '@/lib/email-service';
// ... fetch users and posts from Firestore

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Determine if it's weekly or monthly
  const type = new URL(request.url).searchParams.get('type');

  // Fetch data and send reminders
  // ...

  return NextResponse.json({ success: true });
}
```

Add to `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/send-reminders?type=weekly",
      "schedule": "0 9 * * 1"
    },
    {
      "path": "/api/cron/send-reminders?type=monthly",
      "schedule": "0 9 1 * *"
    }
  ]
}
```

### Option 2: Using External Cron Service

Use services like:
- [cron-job.org](https://cron-job.org)
- [EasyCron](https://www.easycron.com)
- GitHub Actions

Set them to hit your API endpoint at scheduled intervals.

## User Notification Preferences

Users can manage their email preferences in the Settings page. The preferences are stored in the `users` collection:

```typescript
{
  emailNotifications: {
    postReadyForApproval: boolean,
    postApproved: boolean,
    postRejected: boolean,
    commentAdded: boolean,
    weeklyDigest: boolean,
    monthlyDigest: boolean,
  }
}
```

## Email Templates

All email templates are defined in `/src/lib/email-templates.ts`. You can customize:
- Colors and branding
- Layout and styling
- Content and messaging
- Logo and images

## Testing

### Test in Development

1. Start your dev server: `npm run dev`
2. Trigger an action (approve/reject a post, add a comment)
3. Check Resend Dashboard → Logs to see sent emails
4. Emails will be sent to real addresses (be careful!)

### Test Email Service

Create a test file:

```typescript
import { sendEmailNotification } from '@/lib/email-service';

await sendEmailNotification({
  type: 'post-ready-for-approval',
  to: 'your-test-email@example.com',
  recipientName: 'Test User',
  post: mockPost,
});
```

## Rate Limits

Resend free tier includes:
- 100 emails/day
- 3,000 emails/month

For production, consider upgrading to a paid plan.

## Troubleshooting

### Emails Not Sending

1. Check your RESEND_API_KEY in `.env.local`
2. Check Resend Dashboard → Logs for errors
3. Verify email addresses are valid
4. Check console for error messages

### Emails Going to Spam

1. Verify your domain in Resend
2. Add SPF, DKIM, and DMARC records
3. Avoid spam trigger words
4. Include unsubscribe links

### Email Formatting Issues

1. Test emails in different clients (Gmail, Outlook, etc.)
2. Use inline CSS for styling
3. Avoid complex layouts
4. Test responsive design

## Security Notes

- Never expose your RESEND_API_KEY in client-side code
- Always validate input in API routes
- Use CRON_SECRET for scheduled tasks
- Respect user preferences (check emailNotifications)
- Include unsubscribe options

## Support

- Resend Documentation: https://resend.com/docs
- Resend Status: https://status.resend.com
- Support: support@resend.com

## Next Steps

1. Set up Resend account
2. Add environment variables
3. Test email sending
4. Configure cron jobs for reminders
5. Customize email templates
6. Monitor email delivery

Happy emailing! 📧
