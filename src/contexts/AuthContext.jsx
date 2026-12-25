import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthChange } from '../services/authService';
import { verifyUserRole } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const roleData = await verifyUserRole(firebaseUser.email);

          if (roleData.found_in_db) {
            setUser(firebaseUser);
            setUserRole(roleData.role);
            setUserProfile({
              email: roleData.email,
              displayName: roleData.displayName,
              role: roleData.role,
              createdAt: roleData.createdAt
            });
          } else {
            setUser(null);
            setUserRole(null);
            setUserProfile(null);
          }
        } catch (error) {
          console.error('Error verifying user role:', error);
          setUser(null);
          setUserRole(null);
          setUserProfile(null);
        }
      } else {
        setUser(null);
        setUserRole(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    userRole,
    userProfile,
    loading,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
