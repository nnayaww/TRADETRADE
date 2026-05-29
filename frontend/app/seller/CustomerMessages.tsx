import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList, KeyboardAvoidingView, Platform,
    StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

interface Thread {
  id: string;
  buyer: string;
  lastMessage: string;
  time: string;
  unread: number;
}

interface Message {
  id: string;
  text: string;
  from: 'buyer' | 'seller';
  time: string;
}

const THREADS: Thread[] = [
  { id: '1', buyer: 'Sarah J.', lastMessage: 'Is this still available?', time: '2m ago', unread: 2 },
  { id: '2', buyer: 'Michael C.', lastMessage: 'Can you do bulk discount?', time: '1h ago', unread: 1 },
  { id: '3', buyer: 'Emma W.', lastMessage: 'Thanks for the quick delivery!', time: '3h ago', unread: 0 },
  { id: '4', buyer: 'David B.', lastMessage: 'When will it be restocked?', time: '1d ago', unread: 0 },
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  '1': [
    { id: 'm1', text: 'Hi, is the Wireless Earbuds still available?', from: 'buyer', time: '10:30' },
    { id: 'm2', text: 'Yes it is! We have 5 units left.', from: 'seller', time: '10:32' },
    { id: 'm3', text: 'Is this still available?', from: 'buyer', time: '10:35' },
  ],
  '2': [
    { id: 'm1', text: 'I want to order 10 units. Can you do bulk discount?', from: 'buyer', time: '09:00' },
  ],
};

export default function CustomerMessages() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeThread, setActiveThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Record<string, Message[]>>(MOCK_MESSAGES);
  const [input, setInput] = useState('');
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const sendMessage = () => {
    if (!input.trim() || !activeThread) return;
    const msg: Message = { id: Date.now().toString(), text: input.trim(), from: 'seller', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(m => ({ ...m, [activeThread.id]: [...(m[activeThread.id] ?? []), msg] }));
    setInput('');
  };

  if (activeThread) {
    const threadMessages = messages[activeThread.id] ?? [];
    return (
      <KeyboardAvoidingView style={[styles.container, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setActiveThread(null)}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{activeThread.buyer}</Text>
          <View style={{ width: 24 }} />
        </View>
        <FlatList
          data={threadMessages}
          keyExtractor={m => m.id}
          contentContainerStyle={styles.messagesList}
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.from === 'seller' ? styles.bubbleSeller : styles.bubbleBuyer]}>
              <Text style={[styles.bubbleText, item.from === 'seller' && styles.bubbleTextSeller]}>{item.text}</Text>
              <Text style={[styles.bubbleTime, item.from === 'seller' && { color: 'rgba(255,255,255,0.7)' }]}>{item.time}</Text>
            </View>
          )}
        />
        <View style={[styles.inputRow, { paddingBottom: insets.bottom + 8 }]}>
          <TextInput style={styles.msgInput} placeholder="Type a message..." placeholderTextColor="#9CA3AF" value={input} onChangeText={setInput} />
          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <Ionicons name="send" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Customer Messages</Text>
        <View style={{ width: 24 }} />
      </View>
      <FlatList
        data={THREADS}
        keyExtractor={t => t.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.threadCard, { backgroundColor: colors.card }]} onPress={() => setActiveThread(item)}>
            <View style={styles.threadAvatar}>
              <Text style={styles.threadAvatarText}>{item.buyer[0]}</Text>
            </View>
            <View style={styles.threadInfo}>
              <Text style={[styles.threadBuyer, { color: colors.text }]}>{item.buyer}</Text>
              <Text style={[styles.threadLast, { color: colors.textSecondary }]} numberOfLines={1}>{item.lastMessage}</Text>
            </View>
            <View style={styles.threadMeta}>
              <Text style={styles.threadTime}>{item.time}</Text>
              {item.unread > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{item.unread}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  statusBar: {},
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  list: { padding: 12 },
  threadCard: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 10, alignItems: 'center', gap: 12 },
  threadAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: PRIMARY, justifyContent: 'center', alignItems: 'center' },
  threadAvatarText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  threadInfo: { flex: 1 },
  threadBuyer: { fontSize: 15, fontWeight: '600', color: '#1F2937', marginBottom: 3 },
  threadLast: { fontSize: 13, color: '#6B7280' },
  threadMeta: { alignItems: 'flex-end', gap: 6 },
  threadTime: { fontSize: 11, color: '#9CA3AF' },
  unreadBadge: { backgroundColor: PRIMARY, borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 5 },
  unreadText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  messagesList: { padding: 16, gap: 10 },
  bubble: { maxWidth: '75%', borderRadius: 16, padding: 12 },
  bubbleBuyer: { backgroundColor: '#F3F4F6', alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  bubbleSeller: { backgroundColor: PRIMARY, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  bubbleText: { fontSize: 14, color: '#1F2937', lineHeight: 20 },
  bubbleTextSeller: { color: '#FFF' },
  bubbleTime: { fontSize: 10, color: '#9CA3AF', marginTop: 4, textAlign: 'right' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingTop: 10, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  msgInput: { flex: 1, backgroundColor: '#F3F4F6', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14, color: '#333' },
  sendBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: PRIMARY, justifyContent: 'center', alignItems: 'center' },
});
