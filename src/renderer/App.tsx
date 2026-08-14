import React, { useEffect } from 'react';
import { PetView } from './components/PetView/PetView';
import { MiniChat } from './components/ChatBubble/MiniChat';
import { ChatPanel } from './components/ChatBubble/ChatPanel';
import { useChatStore } from './stores/chatStore';
import { useConfigStore } from './stores/configStore';
import { dbService } from './services/dbService';
import './global.css';

const App: React.FC = () => {
  const { isPanelOpen, loadMessages } = useChatStore();
  const { loadConfig } = useConfigStore();

  useEffect(() => {
    loadConfig();
    // 启动时从数据库加载历史记录，恢复展示
    dbService.loadHistory().then(msgs => {
      if (msgs.length > 0) {
        loadMessages(msgs.map(m => ({
          ...m,
          role: m.role as 'user' | 'assistant' | 'system',
        })));
        console.log('[App] 已恢复', msgs.length, '条历史消息');
      }
    });
  }, []);

  if (isPanelOpen) {
    return (
      <div className="app-container app-panel">
        <ChatPanel />
      </div>
    );
  }

  return (
    <div className="app-container">
      <PetView />
      <MiniChat />
    </div>
  );
};

export default App;
