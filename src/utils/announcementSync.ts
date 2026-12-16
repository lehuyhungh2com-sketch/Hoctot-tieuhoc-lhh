import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { ContestItem, PublicAnnouncement } from '../types';
import { buildPublicTargetLabel } from './contestHelpers';

/**
 * Publishes a non-PII public announcement document so students see active assignment reminders
 * on the login screen without exposing exam questions, answers, or individual student names.
 */
export async function syncPublicContestAnnouncement(contest: ContestItem): Promise<void> {
  const payload: PublicAnnouncement = {
    id: contest.id,
    contestId: contest.id,
    title: contest.title.slice(0, 150),
    subject: contest.subject,
    targetLabel: buildPublicTargetLabel(contest).slice(0, 100),
    teacherName: (contest.teacherName || 'Giáo viên').slice(0, 100),
    questionCount: Array.isArray(contest.questions) ? contest.questions.length : 0,
    durationMinutes: contest.durationMinutes || 20,
    endDate: contest.endDate || '',
    createdAt: contest.createdAt || new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'public_announcements', contest.id), payload, { merge: true });
  } catch {
    // Non-blocking: if personal Firebase rules haven't added public_announcements yet,
    // authenticated post-login reminders still work 100% from contests collection.
  }
}
