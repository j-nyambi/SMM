# 📧 Email Notifications - Quick Reference Card

## 🔑 Environment Variables Needed

```bash
RESEND_API_KEY=re_xxxxxxxxxxxxx
EMAIL_FROM="Your App <noreply@yourdomain.com>"
NEXT_PUBLIC_APP_URL=http://localhost:9002
CRON_SECRET=your_random_secret_string
```

## 📥 Import Statements

```typescript
import {
  notifyApproversPostReady,
  notifyCreatorPostApproved,
  notifyCreatorPostRejected,
  notifyCommentAdded,
} from '@/lib/email-service';
```

## 📤 Send Email Functions

### 1. Post Submitted for Approval
```typescript
await notifyApproversPostReady(post, approvers);
```

### 2. Post Approved
```typescript
await notifyCreatorPostApproved(post, creator, approver, comment?);
```

### 3. Post Rejected
```typescript
await notifyCreatorPostRejected(post, creator, reviewer, reason?);
```

### 4. Comment Added
```typescript
await notifyCommentAdded(post, comment, recipients);
```

## 🔧 API Endpoints

### Send Email
```
POST /api/send-email
Body: EmailNotificationData
```

### Weekly Reminder (Cron)
```
GET /api/cron/send-reminders?type=weekly
Header: Authorization: Bearer CRON_SECRET
```

### Monthly Reminder (Cron)
```
GET /api/cron/send-reminders?type=monthly
Header: Authorization: Bearer CRON_SECRET
```

## 👤 User Email Preferences

```typescript
{
  emailNotifications: {
    postReadyForApproval: boolean,  // Default: true
    postApproved: boolean,          // Default: true
    postRejected: boolean,          // Default: true
    commentAdded: boolean,          // Default: true
    weeklyDigest: boolean,          // Default: true
    monthlyDigest: boolean,         // Default: true
  }
}
```

## ⏰ Cron Schedule

- **Weekly**: Every Monday at 9:00 AM UTC
- **Monthly**: 1st of month at 9:00 AM UTC

Format: `minute hour day month dayOfWeek`

## 🎨 Email Types & Colors

| Type | Color | Icon | Use Case |
|------|-------|------|----------|
| Post Ready for Approval | Blue (#4F46E5) | 📝 | New post needs review |
| Post Approved | Green (#10B981) | 🎉 | Post approved |
| Post Rejected | Red (#EF4444) | 🔄 | Changes requested |
| Comment Added | Purple (#8B5CF6) | 💬 | New comment |
| Weekly Reminder | Sky Blue (#0EA5E9) | 📅 | Weekly digest |
| Monthly Reminder | Purple (#7C3AED) | 📊 | Monthly summary |

## 📊 Resend Free Tier

- 100 emails/day
- 3,000 emails/month
- Unlimited email tracking

## ✅ Integration Checklist

- [ ] Get Resend API key
- [ ] Add environment variables
- [ ] Update user documents with email preferences
- [ ] Import email service functions
- [ ] Add notification calls after post actions
- [ ] Test with your email
- [ ] Deploy to production
- [ ] Monitor Resend dashboard

## 🧪 Test Commands

### Local Test
```bash
# Test email API
curl -X POST http://localhost:9002/api/send-email \
  -H "Content-Type: application/json" \
  -d '{"type":"post-ready-for-approval","to":"test@example.com","recipientName":"Test","post":{}}'

# Test weekly reminder
curl http://localhost:9002/api/cron/send-reminders?type=weekly \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

## 📁 Key Files

| File | Purpose |
|------|---------|
| `src/types/index.ts` | Types & interfaces |
| `src/lib/email-templates.ts` | HTML email templates |
| `src/lib/email-service.ts` | Helper functions |
| `src/app/api/send-email/route.ts` | Send email API |
| `src/app/api/cron/send-reminders/route.ts` | Scheduled reminders |
| `vercel.json` | Cron configuration |
| `.env.local` | Environment variables |

## 🆘 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| Emails not sending | Check RESEND_API_KEY in .env.local |
| Emails in spam | Verify domain in Resend |
| Cron not working | Check CRON_SECRET and Firebase Admin creds |
| Template not rendering | Check HTML syntax in email-templates.ts |
| Rate limit exceeded | Upgrade Resend plan |

## 🔗 Useful Links

- Resend Dashboard: https://resend.com/emails
- Resend Docs: https://resend.com/docs
- Email HTML Tester: https://www.campaignmonitor.com/testing/
- Cron Expression Generator: https://crontab.guru/

## 💡 Pro Tips

1. Always test with your own email first
2. Check spam folder during testing
3. Monitor Resend logs for errors
4. Keep templates simple (complex HTML breaks)
5. Respect user preferences
6. Include unsubscribe options
7. Test on mobile devices
8. Track open/click rates

---

**Quick Start:** Get Resend API key → Add to `.env.local` → Import functions → Add to your code → Test → Deploy

**Need Help?** Check `EMAIL_NOTIFICATIONS_SETUP.md` for detailed instructions
