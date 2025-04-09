export const config = { runtime: 'edge' };

export default async function handler() {
  const rules = [
    'No loud noises after 10 PM.',
    'Pets must be on leashes in common areas.',
    'Park vehicles in assigned spots only.'
  ];

  const rulesList = rules.map((rule, index) => `${index + 1}. ${rule}`).join('\n');

  return new Response(`Building Rules:\n${rulesList}`, {
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
  });
} 