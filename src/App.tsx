import { useState, useEffect } from 'react';
import { UserProvider, useUser } from './contexts/UserContext';
import { ChatProvider } from './contexts/ChatContext';
import { SystemProvider } from './contexts/SystemContext';
import { LoginModal } from './components/modals/LoginModal';
import { Sidebar } from './components/layout/Sidebar';
import { ChatArea } from './components/layout/ChatArea';
import { ActivityPanel } from './components/layout/ActivityPanel';
import { useWebSocket } from './hooks/useWebSocket';

function AppContent() {
  const [showLoginModal, setShowLoginModal] = useState(true);
  const { state: userState } = useUser();

  // 初始化WebSocket连接
  useWebSocket();

  useEffect(() => {
    // 如果用户已登录，隐藏登录模态框
    if (userState.isLoggedIn) {
      setShowLoginModal(false);
    } else {
      setShowLoginModal(true);
    }
  }, [userState.isLoggedIn]);

  return (
    <div className="h-screen flex bg-gray-100">
      {/* 登录模态框 */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />

      {/* 主应用界面 */}
      {userState.isLoggedIn && (
        <>
          {/* 左侧边栏 */}
          <Sidebar />

          {/* 主聊天区域 */}
          <ChatArea />

          {/* 右侧活动面板 */}
          <ActivityPanel />
        </>
      )}
    </div>
  );
}

function App() {
  return (
    <UserProvider>
      <ChatProvider>
        <SystemProvider>
          <AppContent />
        </SystemProvider>
      </ChatProvider>
    </UserProvider>
  );
}

export default App;
