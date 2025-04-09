export const config = { runtime: 'edge' };

export default async function handler(req) {
  const now = new Date();
  const date = now.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  
  return new Response(date, {
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
  });
} 