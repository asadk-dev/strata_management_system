// Edge function for current time
export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
  
  return new Response(time, {
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
  });
} 