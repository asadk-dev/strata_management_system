export const config = { runtime: 'edge' };

export default async function handler() {
  const meetingDate = new Date('2025-05-03'); // May 3rd, 2025
  const today = new Date();
  const diffInDays = Math.ceil(
    (meetingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  return new Response(
    `Next Committee Meeting: May 3rd, 2025 (${diffInDays} days remaining)`,
    {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    }
  );
} 