import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

interface Conversation {
  id: string;
  shopName: string;
  shopImage: string;
  lastMessage: string;
  time: string;
  unread: number;
}

const MOCK_CONVERSATIONS: Conversation[] = [
  { id: '1', shopName: 'Tech Gadget Store', shopImage: 'https://picsum.photos/seed/shop1/100/100', lastMessage: 'Your order has been shipped!', time: '2m ago', unread: 2 },
  { id: '2', shopName: 'Audio Pro', shopImage: 'https://picsum.photos/seed/shop2/100/100', lastMessage: 'Thank you for your purchase', time: '1h ago', unread: 0 },
  { id: '3', shopName: 'Wearable Tech', shopImage: 'https://picsum.photos/seed/shop3/100/100', lastMessage: 'Is the item still available?', time: '3h ago', unread: 1 },
  { id: '4', shopName: 'Power Solutions', shopImage: 'https://picsum.photos/seed/shop4/100/100', lastMessage: 'We have a special offer for you!', time: 'Yesterday', unread: 0 },
];

interface Message {
  id: string;
  text: string;
  sender: 'buyer' | 'seller';
  time: string;
}

const MOCK_MESSAGES: Message[] = [
  { id: '1', text: 'Hi, I have a question about my order', sender: 'buyer', time: '10:00 AM' },
  { id: '2', text: 'Hello! How can I help you?', sender: 'seller', time: '10:02 AM' },
  { id: '3', text: 'When will my order be shipped?', sender: 'buyer', time: '10:03 AM' },
  { id: '4', text: 'Your order has been shipped! Tracking ID: TRK123456', sender: 'seller', time: '10:05 AM' },
  { id: '5', text: 'Great, thank you!', sender: 'buyer', time: '10:06 AM' },
];

export default function Messages() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const [activeChat, setActiveChat] = useState<Conversation | null>(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);

  const sendMessage = () => {
    if (!message.trim()) return;
    setMessages(prev => [...prev, { id: Date.now().toString(), text: message.trim(), sender: 'buyer', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setMessage('');
  };

  if (activeChat) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />
        <View style={styles.chatHeader}>
          <TouchableOpacity onPress={() => setActiveChat(null)} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Image source={{ uri: activeChat.shopImage }} style={styles.chatAvatar} />
          <View style={styles.chatHeaderInfo}>
            <Text style={styles.chatHeaderName}>{activeChat.shopName}</Text>
            <Text style={styles.chatHeaderStatus}>Online</Text>
          </View>
          <TouchableOpacity style={styles.callBtn}>
            <Ionicons name="call-outline" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={messages}
          keyExtractor={item => item.id}
          contentContainerStyle={[styles.messagesList, { paddingBottom: 16 }]}
          renderItem={({ item }) => (
            <View style={[styles.messageBubbleWrap, item.sender === 'buyer' && styles.buyerBubbleWrap]}>
              <View style={[styles.messageBubble, item.sender === 'buyer' ? styles.buyerBubble : [styles.sellerBubble, { backgroundColor: colors.card }]]}>
                <Text style={[styles.messageText, item.sender === 'seller' && { color: colors.text }]}>{item.text}</Text>
                <Text style={[styles.messageTime, item.sender === 'seller' && { color: colors.textMuted }]}>{item.time}</Text>
              </View>
            </View>
          )}
        />

        <View style={[styles.inputBar, { backgroundColor: colors.card, paddingBottom: insets.bottom + 8 }]}>
          <TouchableOpacity style={styles.attachBtn}>
            <Ionicons name="attach" size={22} color={colors.textMuted} />
          </TouchableOpacity>
          <TextInput
            style={[styles.messageInput, { backgroundColor: colors.background, color: colors.text }]}
            placeholder="Type a message..."
            placeholderTextColor={colors.textMuted}
            value={message}
            onChangeText={setMessage}
            multiline
          />
          <TouchableOpacity style={[styles.sendBtn, { backgroundColor: PRIMARY }]} onPress={sendMessage}>
            <Ionicons name="send" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Messages</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={MOCK_CONVERSATIONS}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.convList, { paddingBottom: insets.bottom + 24 }]}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.convCard, { backgroundColor: colors.card }]} onPress={() => setActiveChat(item)}>
            <View style={styles.convAvatarWrap}>
              <Image source={{ uri: item.shopImage }} style={styles.convAvatar} />
              <View style={styles.onlineDot} />
            </View>
            <View style={styles.convInfo}>
              <View style={styles.convTopRow}>
                <Text style={[styles.convName, { color: colors.text }]}>{item.shopName}</Text>
                <Text style={[styles.convTime, { color: colors.textMuted }]}>{item.time}</Text>
              </View>
              <View style={styles.convBottomRow}>
                <Text style={[styles.convLastMsg, { color: colors.textSecondary }]} numberOfLines={1}>{item.lastMessage}</Text>
                {item.unread > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{item.unread}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBg: {},
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  convList: { padding: 12, gap: 8 },
  convCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 14, gap: 12 },
  convAvatarWrap: { position: 'relative' },
  convAvatar: { width: 52, height: 52, borderRadius: 26 },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: '#10B981', borderWidth: 2, borderColor: '#FFF' },
  convInfo: { flex: 1 },
  convTopRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  convName: { fontSize: 15, fontWeight: '600' },
  convTime: { fontSize: 12 },
  convBottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  convLastMsg: { fontSize: 13, flex: 1 },
  unreadBadge: { backgroundColor: PRIMARY, borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6 },
  unreadText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  chatHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, backgroundColor: PRIMARY, gap: 10 },
  chatAvatar: { width: 40, height: 40, borderRadius: 20 },
  chatHeaderInfo: { flex: 1 },
  chatHeaderName: { fontSize: 15, fontWeight: '700', color: '#FFF' },
  chatHeaderStatus: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  callBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  messagesList: { padding: 16, gap: 8 },
  messageBubbleWrap: { alignItems: 'flex-start', marginBottom: 8 },
  buyerBubbleWrap: { alignItems: 'flex-end' },
  messageBubble: { maxWidth: '75%', borderRadius: 16, padding: 12 },
  buyerBubble: { backgroundColor: PRIMARY, borderBottomRightRadius: 4 },
  sellerBubble: { borderBottomLeftRadius: 4 },
  messageText: { fontSize: 14, color: '#FFF', lineHeight: 20 },
  messageTime: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 4, textAlign: 'right' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, paddingTop: 8, gap: 8, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  attachBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  messageInput: { flex: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14, maxHeight: 100 },
  sendBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
});
