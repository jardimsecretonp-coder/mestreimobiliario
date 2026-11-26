import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * ScrollToTop Component
 * Ensures the browser viewport always scrolls to the very top (0, 0)
 * whenever the user navigates to a new page (e.g. going from Landing Page to /loja).
 * Avoids resetting scroll when navigating within the store itself (/loja <-> /loja/*).
 */
export function ScrollToTop() {
  const { pathname, search } = useLocation();
  const prevPathRef = useRef<string>('');

  useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = pathname;

    // Se estiver navegando entre categorias dentro da própria loja (/loja, /loja/meliponicultura, etc.),
    // não rolar para o topo para preservar a posição do usuário na lista de produtos.
    const isIntraStore = prev.startsWith('/loja') && pathname.startsWith('/loja');
    if (isIntraStore) {
      return;
    }

    // If there is an anchor hash (e.g. #oferta), let browser or smooth scroll handle it
    if (window.location.hash) {
      return;
    }

    // Scroll window, documentElement and body immediately
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant' as ScrollBehavior
    });

    if (document.documentElement) {
      document.documentElement.scrollTop = 0;
    }
    if (document.body) {
      document.body.scrollTop = 0;
    }
  }, [pathname, search]);

  return null;
}
