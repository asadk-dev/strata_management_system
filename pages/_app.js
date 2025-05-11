import '../styles/global.css';
import { AuthProvider } from '../context/AuthContext';
import Cookies from 'js-cookie';
import { useRouter } from 'next/router';
import { useEffect, useRef } from 'react';

function MyApp({ Component, pageProps }) {
  const router = useRouter();
  const hasRedirected = useRef(false);

  useEffect(() => {
    // Only set the last visited page if it's not /dashboard or /
    if (router.pathname !== '/dashboard' && router.pathname !== '/') {
      Cookies.set('lastVisited', router.pathname, { expires: 1 });
    }
  }, [router.pathname]);

  useEffect(() => {
    if (!router.isReady || hasRedirected.current) return;
    const lastVisited = Cookies.get('lastVisited');
    // Only redirect if lastVisited exists and is different from the current path
    if (
      lastVisited &&
      lastVisited !== router.pathname &&
      !['/login', '/logout', '/dashboard', '/'].includes(lastVisited)
    ) {
      // Introduce a delay before redirecting
      setTimeout(() => {
        hasRedirected.current = true;
        router.replace(lastVisited);
      }, 3000); // 3 seconds delay
    }
  }, [router.isReady, router.pathname]);

  return (
    <AuthProvider>
      <Component {...pageProps} />
    </AuthProvider>
  );
}

export default MyApp;
