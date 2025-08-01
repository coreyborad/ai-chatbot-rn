import React, { useState, useCallback, useEffect } from 'react'
import { GiftedChat, Bubble, Composer, ComposerProps } from 'react-native-gifted-chat'
import { IMessage } from 'react-native-gifted-chat';
import { simple } from '../api/grok';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';

const USER_ID = '1';
const AI_ID = '2';
const AI_NAME = 'Gemini Bot';
const USER_NAME = 'You';

// 對話物件型別
interface Conversation {
  id: string;
  title: string;
  messages: IMessage[];
}

export default function Index() {
  // conversations: 所有對話, selectedConversationId: 當前選中的對話ID
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);

  // 初始化：建立一個預設對話
  useEffect(() => {
    const initialConv: Conversation = {
      id: Date.now().toString(),
      title: '新的對話',
      messages: [],
    };
    setConversations([initialConv]);
    setSelectedConversationId(initialConv.id);
  }, []);

  // 取得目前選中的對話
  const currentConversation = conversations.find(c => c.id === selectedConversationId);
  const messages = currentConversation ? currentConversation.messages : [];

  // AI 回覆
  const aiReply = async (userText: string) => {
    const replyMsg = await simple(userText);
    return replyMsg;
  };

  // 發送訊息
  const onSend = useCallback(async (newMessages: IMessage[] = []) => {
    if (!selectedConversationId) return;
    const userText = newMessages[0].text;
    setConversations(prevConvs => prevConvs.map(conv =>
      conv.id === selectedConversationId
        ? { ...conv, messages: GiftedChat.append(conv.messages, newMessages) }
        : conv
    ));
    setIsTyping(true);
    const aiMsg = await aiReply(userText);
    setConversations(prevConvs => prevConvs.map(conv =>
      conv.id === selectedConversationId
        ? {
            ...conv,
            messages: GiftedChat.append(conv.messages, [
              {
                _id: Math.random().toString(),
                text: aiMsg,
                createdAt: new Date(),
                user: { _id: AI_ID, name: AI_NAME },
              },
            ]),
          }
        : conv
    ));
    setIsTyping(false);
  }, [selectedConversationId]);

  // 新增對話
  const handleAddConversation = () => {
    const newConv: Conversation = {
      id: Date.now().toString(),
      title: `新的對話 ${conversations.length + 1}`,
      messages: [],
    };
    setConversations(prev => [...prev, newConv]);
    setSelectedConversationId(newConv.id);
  };

  // 側欄
  const renderSidebar = () => (
    <View style={styles.sidebar}>
      <Text style={styles.sidebarTitle}>對話列表</Text>
      {conversations.map(conv => (
        <TouchableOpacity
          key={conv.id}
          style={[
            styles.conversationItem,
            conv.id === selectedConversationId && styles.selectedConversationItem,
          ]}
          onPress={() => setSelectedConversationId(conv.id)}
        >
          <Text numberOfLines={1} style={styles.conversationTitle}>{conv.title}</Text>
          {conv.messages.length > 0 && (
            <Text numberOfLines={1} style={styles.lastMessage}>
              {conv.messages[0].text}
            </Text>
          )}
        </TouchableOpacity>
      ))}
      <TouchableOpacity style={styles.addButton} onPress={handleAddConversation}>
        <Text style={styles.addButtonText}>＋ 新增對話</Text>
      </TouchableOpacity>
    </View>
  );

  // 自訂Composer (輸入框)
  const renderComposer = (props: React.JSX.IntrinsicAttributes & ComposerProps) => (
    <Composer {...props} textInputProps={{ autoCapitalize: 'none' }} />
  );

  // 主畫面
  return (
    <View style={styles.container}>
      {renderSidebar()}
      <View style={styles.chatArea}>
        {selectedConversationId ? (
          <GiftedChat
            messages={messages}
            alwaysShowSend={true}
            onSend={msgs => onSend(msgs)}
            renderComposer={renderComposer}
            isTyping={isTyping}
            user={{ _id: USER_ID, name: USER_NAME }}
          />
        ) : (
          <View style={styles.emptyChat}><Text>請選擇一個對話</Text></View>
        )}
      </View>
    </View>
  );
}

const sidebarWidth = 120;
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flex: 1,
    height: '100%',
  },
  sidebar: {
    width: sidebarWidth,
    backgroundColor: '#f5f5f5',
    borderRightWidth: 1,
    borderRightColor: '#ddd',
    paddingTop: 30,
    paddingHorizontal: 8,
  },
  sidebarTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
  conversationItem: {
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 6,
    marginBottom: 6,
    backgroundColor: '#fff',
  },
  selectedConversationItem: {
    backgroundColor: '#d0e6ff',
  },
  conversationTitle: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  lastMessage: {
    fontSize: 12,
    color: '#888',
  },
  addButton: {
    marginTop: 16,
    backgroundColor: '#007bff',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  chatArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});