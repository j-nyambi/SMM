import { NextRequest, NextResponse } from 'next/server';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { sendWeeklyReminders, sendMonthlyReminders } from '@/lib/email-service';
import { User, Post } from '@/types';

// Initialize Firebase Admin
if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

export async function GET(request: NextRequest) {
  try {
    // Verify authorization
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return new Response('Unauthorized', { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type'); // 'weekly' or 'monthly'

    if (!type || (type !== 'weekly' && type !== 'monthly')) {
      return NextResponse.json(
        { error: 'Invalid type parameter. Must be "weekly" or "monthly"' },
        { status: 400 }
      );
    }

    const db = getFirestore();

    // Fetch all users
    const usersSnapshot = await db.collection('users').get();
    const users: User[] = usersSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as User));

    // Fetch all pending posts
    const postsSnapshot = await db
      .collection('posts')
      .where('status', '==', 'pending')
      .get();
    const pendingPosts: Post[] = postsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as Post));

    // Filter for approvers only
    const approvers = users.filter(
      user => user.role === 'approver' || user.role === 'admin'
    );

    // Map pending posts by approver
    const pendingPostsByApprover = new Map<string, Post[]>();

    for (const approver of approvers) {
      const approverPosts = pendingPosts.filter(post => {
        // Admin sees all pending posts
        if (approver.role === 'admin') return true;
        // Approver sees posts assigned to them
        return post.assignedApprovers.includes(approver.id);
      });

      if (approverPosts.length > 0) {
        pendingPostsByApprover.set(approver.id, approverPosts);
      }
    }

    // Send reminders based on type
    if (type === 'weekly') {
      await sendWeeklyReminders(approvers, pendingPostsByApprover);
    } else if (type === 'monthly') {
      await sendMonthlyReminders(approvers, pendingPostsByApprover);
    }

    return NextResponse.json({
      success: true,
      type,
      approversNotified: approvers.filter(a => pendingPostsByApprover.has(a.id)).length,
      totalPendingPosts: pendingPosts.length,
    });
  } catch (error) {
    console.error('Error sending reminders:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send reminders' },
      { status: 500 }
    );
  }
}
