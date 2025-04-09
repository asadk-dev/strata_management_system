export const config = { runtime: 'edge' };

export default async function handler() {
  const budget = [
    { category: 'Maintenance', amount: '$50,000' },
    { category: 'Utilities', amount: '$30,000' },
    { category: 'Emergency Fund', amount: '$20,000' },
  ];

  const budgetList = budget
    .map((item) => `${item.category}: ${item.amount}`)
    .join('\n');

  return new Response(`2025 Budget:\n${budgetList}`, {
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
  });
} 