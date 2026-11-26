export interface StudentSession {
  uid?: string;
  id?: string;
  name?: string;
  displayName?: string;
  email: string;
  role?: string;
  status?: string;
  plan?: string;
  lastAccess?: string;
}

const SESSION_KEY = 'mestre_abelheiro_student_session_v1';

export function getStoredStudentSession(): StudentSession | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    }
  } catch (e) {
    console.warn('Erro ao ler sessão do aluno:', e);
  }
  return null;
}

export function setStoredStudentSession(session: StudentSession): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      window.dispatchEvent(new Event('mestre_abelheiro_auth_change'));
    }
  } catch (e) {
    console.warn('Erro ao gravar sessão do aluno:', e);
  }
}

export function clearStoredStudentSession(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(SESSION_KEY);
      window.dispatchEvent(new Event('mestre_abelheiro_auth_change'));
    }
  } catch (e) {
    console.warn('Erro ao limpar sessão do aluno:', e);
  }
}

export function subscribeStudentSession(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('mestre_abelheiro_auth_change', handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener('mestre_abelheiro_auth_change', handler);
    window.removeEventListener('storage', handler);
  };
}
