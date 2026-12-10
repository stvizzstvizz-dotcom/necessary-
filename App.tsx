import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, TextInput } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MessageCircle, Phone, ShoppingBag, Settings, PhoneCall, Video } from 'lucide-react-native';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import AuthScreen from './src/screens/AuthScreen';
import { ChatsScreen } from './src/screens/ChatsScreen';
import { MarketScreen } from './src/screens/MarketScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { GlassCard } from './src/components/GlassCard';
import { supabase } from './src/lib/supabase';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Вкладка Звонки
const CallsScreen = () => {
  const { scale, isLight, t } = useTheme();
  const textColor = isLight ? '#0F172A' : '#F8FAFC';

  return (
    <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 54 }}>
      <Text style={{ color: textColor, fontSize: 24 * scale, fontWeight: '800', marginBottom: 14 }}>
        {t('calls')}
      </Text>
      <GlassCard style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={{ color: textColor, fontWeight: '600', fontSize: 16 * scale }}>Necessary Calls</Text>
          <Text style={{ color: '#8892A6', fontSize: 12 * scale }}>Аудио и видео звонки</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity style={styles.callBtn}>
            <PhoneCall color="#FFF" size={18 * scale} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.callBtn}>
            <Video color="#FFF" size={18 * scale} />
          </TouchableOpacity>
        </View>
      </GlassCard>
    </View>
  );
};

// Экран переписки
const ChatRoom = ({ route, navigation }: any) => {
  const { chat, currentUser } = route.params;
  const { background, isLight, scale, boldText } = useTheme();
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    supabase
      .from('messages')
      .select('*')
      .eq('chat_id', chat.id)
      .order('created_at', { ascending: true })
      .then(({ data }) => setMessages(data || []));

    const sub = supabase
      .channel(`room:${chat.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `chat_id=eq.${chat.id}` },
        (payload) => setMessages((prev) => [...prev, payload.new])
      )
      .subscribe();

    return () => {
      supabase.removeChannel(sub);
    };
  }, [chat.id]);

  const sendMessage = async () => {
    if (!text.trim()) return;
    await supabase.from('messages').insert({
      chat_id: chat.id,
      sender_id: currentUser.id,
      content: text.trim(),
    });
    setText('');
  };

  const bgColors =
    background.type === 'gradient' ? background.colors : [background.colors[0], background.colors[0]];

  return (
    <LinearGradient colors={bgColors as any} style={{ flex: 1, paddingTop: 54, paddingHorizontal: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: '#60A5FA', fontSize: 16 * scale, fontWeight: '700' }}>← Назад</Text>
        </TouchableOpacity>
        <Text style={{ color: isLight ? '#000' : '#FFF', fontSize: 18 * scale, fontWeight: '700' }}>
          {chat.title}
        </Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => {
          const isMine = item.sender_id === currentUser.id;
          return (
            <View style={[styles.msgBubble, isMine ? styles.msgMine : styles.msgOther]}>
              <Text style={{ color: '#FFF', fontSize: 15 * scale, fontWeight: boldText ? '700' : '400' }}>
                {item.content}
              </Text>
            </View>
          );
        }}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.msgInput}
          placeholder="Сообщение..."
          placeholderTextColor="#8892A6"
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Text style={{ color: '#FFF', fontWeight: '700' }}>↑</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

// Основной контейнер с фоном и вкладками
const MainTabs = ({ currentUser, setCurrentUser, onLogout }: any) => {
  const { background, liquidGlass, isLight, t } = useTheme();
  const bgColors =
    background.type === 'gradient' ? background.colors : [background.colors[0], background.colors[0]];

  return (
    <LinearGradient colors={bgColors as any} style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: 'transparent' },
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: liquidGlass ? 'transparent' : isLight ? '#FFFFFF' : '#111622',
            borderTopWidth: 0,
            elevation: 0,
          },
          tabBarBackground: () =>
            liquidGlass ? (
              <BlurView intensity={40} tint={isLight ? 'light' : 'dark'} style={StyleSheet.absoluteFill} />
            ) : null,
          tabBarActiveTintColor: '#3B82F6',
          tabBarInactiveTintColor: '#8892A6',
        }}
      >
        <Tab.Screen
          name="ChatsTab"
          options={{
            title: t('chats'),
            tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} />,
          }}
        >
          {(props) => <ChatsScreen {...props} currentUser={currentUser} />}
        </Tab.Screen>

        <Tab.Screen
          name="CallsTab"
          component={CallsScreen}
          options={{
            title: t('calls'),
            tabBarIcon: ({ color, size }) => <Phone color={color} size={size} />,
          }}
        />

        <Tab.Screen
          name="MarketTab"
          options={{
            title: t('market'),
            tabBarIcon: ({ color, size }) => <ShoppingBag color={color} size={size} />,
          }}
        >
          {(props) => (
            <MarketScreen {...props} currentUser={currentUser} setCurrentUser={setCurrentUser} />
          )}
        </Tab.Screen>

        <Tab.Screen
          name="SettingsTab"
          options={{
            title: t('settings'),
            tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
          }}
        >
          {(props) => (
            <SettingsScreen
              {...props}
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              onLogout={onLogout}
            />
          )}
        </Tab.Screen>
      </Tab.Navigator>
    </LinearGradient>
  );
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setCurrentUser(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!currentUser) {
    return <AuthScreen />;
  }

  return (
    <ThemeProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main">
            {(props) => (
              <MainTabs
                {...props}
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                onLogout={async () => {
                  await supabase.auth.signOut();
                  setCurrentUser(null);
                }}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="ChatRoom" component={ChatRoom} />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  callBtn: { backgroundColor: '#22C55E', padding: 10, borderRadius: 12 },
  msgBubble: { padding: 12, borderRadius: 16, marginBottom: 8, maxWidth: '80%' },
  msgMine: { backgroundColor: '#3B82F6', alignSelf: 'flex-end' },
  msgOther: { backgroundColor: 'rgba(255,255,255,0.12)', alignSelf: 'flex-start' },
  inputRow: { flexDirection: 'row', gap: 8, paddingBottom: 28, paddingTop: 8 },
  msgInput: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', color: '#FFF', padding: 12, borderRadius: 14 },
  sendBtn: { backgroundColor: '#3B82F6', width: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
