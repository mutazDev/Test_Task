import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { User, Permission, Role } from '../types/index.ts';
import { ROLE_PERMISSIONS } from '../types/index.ts';
import seedUsers from '../data/seed_users.json';

interface AuthContextValue {
  currentUser: User;
  switchUser: (userId: string) => void;
  can: (permission: Permission) => boolean;
  allUsers: User[];
  syncUserRole: (userId: string, role: Role) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const initialUsers = seedUsers as User[];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [allUsers, setAllUsers] = useState<User[]>(initialUsers);
  const [currentUser, setCurrentUser] = useState<User>(initialUsers[0]);

  const switchUser = useCallback((userId: string) => {
    setAllUsers((prev) => {
      const user = prev.find((u) => u.id === userId);
      if (user) setCurrentUser(user);
      return prev;
    });
  }, []);

  const syncUserRole = useCallback((userId: string, role: Role) => {
    setAllUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    setCurrentUser((prev) => (prev.id === userId ? { ...prev, role } : prev));
  }, []);

  const can = useCallback(
    (permission: Permission) => {
      return ROLE_PERMISSIONS[currentUser.role as Role].includes(permission);
    },
    [currentUser.role],
  );

  return (
    <AuthContext.Provider value={{ currentUser, switchUser, can, allUsers, syncUserRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
