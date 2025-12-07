import React, { useState, useRef, useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  Dimensions,
  Linking,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
let Clipboard = null;
try { Clipboard = require('expo-clipboard'); } catch (e) { Clipboard = null; }

const { width } = Dimensions.get('window');

// Mock data for posts
const MOCK_POSTS = [
  {
    id: 1,
    user: 'דני',
    avatar: '👤',
    time: 'לפני 5 דקות',
    content: 'היום זה יום 30 שלי! אני מרגיש חזק יותר מתמיד. תודה לכולם על התמיכה 💪',
    likes: 12,
    comments: 3,
    isLiked: false,
  },
  {
    id: 2,
    user: 'יוסי',
    avatar: '👨',
    time: 'לפני 15 דקות',
    content: 'מישהו עובר דרך יום קשה? אני כאן אם מישהו צריך לדבר',
    likes: 8,
    comments: 5,
    isLiked: true,
  },
  {
    id: 3,
    user: 'אבי',
    avatar: '🧑',
    time: 'לפני שעה',
    content: 'טיפ שעזר לי היום: כשאתם מרגישים דחף, צאו לטיול קצר בחוץ. האוויר הצח עוזר!',
    likes: 24,
    comments: 7,
    isLiked: false,
  },
  {
    id: 4,
    user: 'משה',
    avatar: '👔',
    time: 'לפני 2 שעות',
    content: 'תודה לביידים על השינוי שאתם מביאים לחיים שלי. כל יום הוא ניצחון חדש 🎉',
    likes: 18,
    comments: 4,
    isLiked: false,
  },
];

export default function CommunityScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('community');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Telegram group configuration - replace with your actual group
  const TELEGRAM_USERNAME = 'inmyhandsanon'; // e.g. my_group_name
  const TELEGRAM_LINK = `https://t.me/${TELEGRAM_USERNAME}`;
  const TELEGRAM_DEEP = `tg://resolve?domain=${TELEGRAM_USERNAME}`;

  const joinTelegram = async () => {
    try {
      // Try deep link first (opens app if installed)
      const supported = await Linking.canOpenURL(TELEGRAM_DEEP);
      if (supported) {
        await Linking.openURL(TELEGRAM_DEEP);
        return;
      }
      // Fallback to web link
      const webSupported = await Linking.canOpenURL(TELEGRAM_LINK);
      if (webSupported) {
        await Linking.openURL(TELEGRAM_LINK);
        return;
      }
      // Last resort: copy link to clipboard
      if (Clipboard && Clipboard.setStringAsync) {
        await Clipboard.setStringAsync(TELEGRAM_LINK);
        Alert.alert('קישור הועתק', 'הקישור לקבוצת הטלגרם הועתק ללוח. פתחו את הטלגרם והדביקו את הקישור.');
        return;
      }
      Alert.alert('לא ניתן לפתוח', 'לא ניתן לפתוח את הקישור. העתק ידנית: ' + TELEGRAM_LINK);
    } catch (e) {
      Alert.alert('שגיאה', 'לא ניתן לפתוח את הקישור: ' + (e?.message || e));
    }
  };

  return (
    <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <Text style={styles.headerTitle}>קהילה</Text>
        </Animated.View>

        {/* Simple CTA to join Telegram group */}
        <Animated.View style={[styles.ctaWrapper, { opacity: fadeAnim }]}>
          <View style={styles.ctaCardSimple}>
            <Text style={styles.ctaTitleSimple}>הצטרפו לקבוצת הטלגרם שלנו</Text>
            <Text style={styles.ctaSubtitleSimple}>קבלו תמיכה בזמן אמת, עדכונים ומשאבים בלעדיים</Text>

            <TouchableOpacity style={styles.joinButton} onPress={joinTelegram} activeOpacity={0.85}>
              <LinearGradient colors={['#10b981', '#059669']} style={styles.joinButtonGradient}>
                <Text style={styles.joinButtonText}>הצטרף לקבוצת הטלגרם</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Navigation Bar */}
        <View style={styles.navBar}>
          <LinearGradient
            colors={['rgba(30,41,59,0.98)', 'rgba(15,23,42,0.98)']}
            style={styles.navGradient}
          >
            <TouchableOpacity style={styles.navItem} onPress={() => {
              setActiveTab('settings');
              navigation.navigate('Settings');
            }}>
              <View style={[styles.iconContainer, activeTab === 'settings' && styles.activeIconContainer]}>
                <Ionicons 
                  name={activeTab === 'settings' ? 'settings' : 'settings-outline'} 
                  size={26} 
                  color={activeTab === 'settings' ? '#a855f7' : '#94a3b8'} 
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem} onPress={() => {
              setActiveTab('map');
              navigation.navigate('RoadMap');
            }}>
              <View style={[styles.iconContainer, activeTab === 'map' && styles.activeIconContainer]}>
                <Ionicons 
                  name={activeTab === 'map' ? 'map' : 'map-outline'} 
                  size={26} 
                  color={activeTab === 'map' ? '#a855f7' : '#94a3b8'} 
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Dashboard')}>
              <View style={[styles.iconContainer, activeTab === 'home' && styles.activeIconContainer]}>
                <Ionicons 
                  name={activeTab === 'home' ? 'home' : 'home-outline'} 
                  size={28} 
                  color={activeTab === 'home' ? '#a855f7' : '#94a3b8'} 
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('community')}>
              <View style={[styles.iconContainer, activeTab === 'community' && styles.activeIconContainer]}>
                <Ionicons 
                  name={activeTab === 'community' ? 'people' : 'people-outline'} 
                  size={26} 
                  color={activeTab === 'community' ? '#a855f7' : '#94a3b8'} 
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem} onPress={() => {
              setActiveTab('progress');
              navigation.navigate('Progress');
            }}>
              <View style={[styles.iconContainer, activeTab === 'progress' && styles.activeIconContainer]}>
                <Ionicons 
                  name={activeTab === 'progress' ? 'stats-chart' : 'stats-chart-outline'} 
                  size={26} 
                  color={activeTab === 'progress' ? '#a855f7' : '#94a3b8'} 
                />
              </View>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    writingDirection: 'rtl',
    textAlign: 'right',
    flex: 1,
  },
  composeButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  composeGradient: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composeSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  composeCard: {
    backgroundColor: 'rgba(30,41,59,0.6)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.2)',
  },
  composeHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  composeAvatar: {
    fontSize: 32,
  },
  composeUser: {
    color: '#94a3b8',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    writingDirection: 'rtl',
  },
  composeInput: {
    color: '#ffffff',
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
    minHeight: 80,
    textAlignVertical: 'top',
    writingDirection: 'rtl',
  },
  composeActions: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  postButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  postButtonGradient: {
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  postButtonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
    writingDirection: 'rtl',
  },
  postButtonDisabled: {
    opacity: 0.5,
  },
  feed: {
    flex: 1,
  },
  feedContent: {
    paddingTop: 16,
    paddingHorizontal: 20,
  },
  postCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  postGradient: {
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  postHeader: {
    marginBottom: 12,
  },
  postUserInfo: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    fontSize: 32,
  },
  userName: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
    writingDirection: 'rtl',
  },
  postTime: {
    flex: 1,
  },
  timeText: {
    color: '#64748b',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    textAlign: 'left',
    writingDirection: 'rtl',
  },
  postContent: {
    color: '#e2e8f0',
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  postActions: {
    flexDirection: 'row-reverse',
    gap: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  actionButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    color: '#94a3b8',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },
  actionTextActive: {
    color: '#ef4444',
  },
  navBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  navGradient: { flexDirection: 'row-reverse', paddingVertical: 12, paddingHorizontal: 8, paddingBottom: 20 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconContainer: { width: 56, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  activeIconContainer: { backgroundColor: 'rgba(168,85,247,0.15)', borderWidth: 1, borderColor: 'rgba(168,85,247,0.3)' },
  ctaWrapper: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  ctaCardSimple: { width: '100%', maxWidth: 720, backgroundColor: 'rgba(30,41,59,0.6)', borderRadius: 16, padding: 24, alignItems: 'flex-end', borderWidth: 1, borderColor: 'rgba(168,85,247,0.12)' },
  ctaTitleSimple: { color: '#ffffff', fontFamily: 'Inter_700Bold', fontSize: 22, marginBottom: 8, textAlign: 'right', writingDirection: 'rtl' },
  ctaSubtitleSimple: { color: '#cbd5e1', fontFamily: 'Inter_400Regular', fontSize: 14, marginBottom: 20, textAlign: 'right', writingDirection: 'rtl' },
  joinButton: { width: '100%', maxWidth: 420, borderRadius: 12, overflow: 'hidden' },
  joinButtonGradient: { paddingVertical: 16, alignItems: 'center' },
  joinButtonText: { color: '#ffffff', fontFamily: 'Inter_700Bold', fontSize: 18 },
});
