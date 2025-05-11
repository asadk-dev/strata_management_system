export const getUser = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;

  try {
    const token = authHeader.split(' ')[1];
    const user = JSON.parse(atob(token));
    return user;
  } catch (error) {
    console.error('Auth error:', error);
    return null;
  }
};

export const isGuest = (req) => {
  const user = getUser(req);
  return user?.role === 'guest';
};

export const getAuthHeader = (user) => {
  return {
    'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
  };
};
