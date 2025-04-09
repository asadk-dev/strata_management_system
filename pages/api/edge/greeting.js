export const config = { runtime: 'edge' };

export default async function handler(req) {
  const currentHour = new Date().getHours();
  const timeMessage =
    currentHour < 12
      ? 'Good Morning!'
      : currentHour < 18
      ? 'Good Afternoon!'
      : 'Good Evening!';
  
  return new Response(timeMessage, {
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
  });
} 