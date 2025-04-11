export default function handler(req, res) {
  const user = req.headers['x-user-data'] ? JSON.parse(req.headers['x-user-data']) : null;

  if (!user) {
    res.redirect(302, '/login');
    return;
  }

  res.redirect(302, '/dashboard');
} 