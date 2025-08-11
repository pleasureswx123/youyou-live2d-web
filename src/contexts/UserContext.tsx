import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { UserSessionManager } from '../utils/userSession';

interface UserState {
  currentUser: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  error: string | null;
  recentUsers: User[];
}

type UserAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'UPDATE_USER'; payload: Partial<User> }
  | { type: 'SET_RECENT_USERS'; payload: User[] };

const initialState: UserState = {
  currentUser: null,
  isLoggedIn: false,
  isLoading: false,
  error: null,
  recentUsers: [],
};

function userReducer(state: UserState, action: UserAction): UserState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        currentUser: action.payload,
        isLoggedIn: true,
        isLoading: false,
        error: null,
      };
    
    case 'LOGOUT':
      return {
        ...state,
        currentUser: null,
        isLoggedIn: false,
        isLoading: false,
        error: null,
      };
    
    case 'UPDATE_USER':
      return {
        ...state,
        currentUser: state.currentUser ? { ...state.currentUser, ...action.payload } : null,
      };
    
    case 'SET_RECENT_USERS':
      return { ...state, recentUsers: action.payload };
    
    default:
      return state;
  }
}

interface UserContextType {
  state: UserState;
  login: (username: string) => Promise<void>;
  logout: () => void;
  switchUser: (userId: string) => Promise<void>;
  syncUser: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface UserProviderProps {
  children: ReactNode;
}

export function UserProvider({ children }: UserProviderProps) {
  const [state, dispatch] = useReducer(userReducer, initialState);
  const sessionManager = new UserSessionManager();

  // 初始化时检查本地会话
  useEffect(() => {
    const session = sessionManager.getCurrentSession();
    if (session) {
      dispatch({ type: 'LOGIN_SUCCESS', payload: session });
    }
  }, []);

  const login = async (username: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      // 创建用户会话
      const user = sessionManager.saveSession({
        userId: username,
        userName: username,
        profile: {
          name: username,
          style: '友好',
          interests: []
        }
      });

      dispatch({ type: 'LOGIN_SUCCESS', payload: user });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '登录失败';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  };

  const logout = (): void => {
    sessionManager.clearSession();
    dispatch({ type: 'LOGOUT' });
  };

  const switchUser = async (userId: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      // 这里可以添加切换用户的逻辑
      await login(userId);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '切换用户失败';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  };

  const syncUser = async (): Promise<void> => {
    if (!state.currentUser) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const updatedUser = await sessionManager.refreshSession(true);
      dispatch({ type: 'UPDATE_USER', payload: updatedUser });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '同步失败';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  };

  const updateUser = (updates: Partial<User>): void => {
    dispatch({ type: 'UPDATE_USER', payload: updates });
    
    // 同时更新本地存储
    if (state.currentUser) {
      sessionManager.saveSession({ ...state.currentUser, ...updates });
    }
  };

  const contextValue: UserContextType = {
    state,
    login,
    logout,
    switchUser,
    syncUser,
    updateUser,
  };

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextType {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
