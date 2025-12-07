import React, { useEffect, useRef, useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Alert,
  Vibration,
  Modal,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import UpcomingLessons from '../components/UpcomingLessons';

const { width } = Dimensions.get('window');

const weekDays = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

function TopStatusCard({ days, timer, startDate, profileName, onTimerPress }) {
  return (
    <View style={styles.topCardWrapper}>
      <LinearGradient
        colors={['rgba(76, 67, 195, 0.55)', 'rgba(67, 217, 255, 0.35)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.topOuterGradient}
      >
        <BlurView intensity={65} tint="dark" style={styles.topCard}>
          <View style={styles.topHeaderRow}>
            <Text style={styles.topOverline}>אתה נקי מפורנו כבר</Text>
            {profileName ? <Text style={styles.topChip}>{profileName}</Text> : null}
          </View>

          <TouchableOpacity activeOpacity={1} onPress={onTimerPress}>
          <View style={styles.ringRow}>
            <View style={styles.ringContainer}>
              <Svg width={120} height={120}>
                <Defs>
                  <SvgGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor="#c084fc" stopOpacity="1" />
                    <Stop offset="100%" stopColor="#60a5fa" stopOpacity="1" />
                  </SvgGradient>
                </Defs>
                <Circle cx={60} cy={60} r={52} stroke="rgba(255,255,255,0.08)" strokeWidth={10} fill="none" />
                <Circle
                  cx={60}
                  cy={60}
                  r={52}
                  stroke="url(#ringGradient)"
                  strokeWidth={10}
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray="240"
                  strokeDashoffset="60"
                />
              </Svg>
              <View style={styles.ringGlow} />
              <Text style={styles.ringDays}>{days}</Text>
              <Text style={styles.ringLabel}>ימים</Text>
            </View>

            <View style={styles.timerBlock}>
              <Text style={styles.timerValue}>{timer}</Text>
              <Text style={styles.timerLabel}>שעות • דקות • שניות</Text>
              <View style={styles.dateRow}>
                <View style={styles.dateDot} />
                <Text style={styles.dateText}>התחלת ב־{startDate}</Text>
              </View>
            </View>
          </View>
          </TouchableOpacity>
        </BlurView>
      </LinearGradient>
    </View>
  );
}

function WeeklyOverview({ data }) {
  return (
    <View style={styles.weekWrapper}>
      <LinearGradient
        colors={['rgba(59,130,246,0.14)', 'rgba(124,58,237,0.1)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.weekCard}
      >
        <View style={styles.weekHeader}>
          <Text style={styles.weekTitle}>שבוע נקי</Text>
          <Text style={styles.weekSubtitle}>שמור על רצף נקי בשבעת הימים</Text>
        </View>
        <View style={styles.weekDaysRow}>
          {data.map((item, idx) => (
            <View key={idx} style={[styles.dayPill, item.done && styles.dayPillDone]}>
              <Text style={[styles.dayLetter, item.done && styles.dayLetterDone]}>{item.label}</Text>
            </View>
          ))}
        </View>
        <LinearGradient colors={['#22c55e', '#10b981']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.weekProgressBar}>
          <View style={[styles.weekProgressFill, { width: `${Math.round((data.filter((d) => d.done).length / data.length) * 100)}%` }]} />
        </LinearGradient>
        <Text style={styles.weekFootnote}>הדלקת את כל הנקודות? המשכת ברצף מושלם.</Text>
      </LinearGradient>
    </View>
  );
}

export default function DashboardScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('home');
  const [cleanStartAt, setCleanStartAt] = useState(null);
  const [elapsed, setElapsed] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [profileName, setProfileName] = useState('');
  const [timerTapCount, setTimerTapCount] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editDays, setEditDays] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const timerRef = useRef(null);
  const tapTimeoutRef = useRef(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  const pad = (num) => String(num ?? 0).padStart(2, '0');

  const formatDate = (value) => {
    if (!value) return '';
    const date = typeof value === 'number' ? new Date(value) : new Date(String(value));
    if (Number.isNaN(date.getTime())) return '';
    const d = pad(date.getDate());
    const m = pad(date.getMonth() + 1);
    const y = date.getFullYear();
    return `${d}.${m}.${y}`;
  };

  const recalcElapsed = (startMs) => {
    if (!startMs) return;
    const now = Date.now();
    const diff = Math.max(0, now - startMs);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    setElapsed({ days, hours, minutes, seconds });
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { getCleanStart, setCleanStart, getSurveyData } = require('../lib/persistence');
        const stored = await getCleanStart();
        const startMs = stored ? new Date(stored).getTime() : Date.now();
        if (!stored) await setCleanStart(new Date(startMs).toISOString());
        if (!mounted) return;
        setCleanStartAt(startMs);
        recalcElapsed(startMs);

        try {
          const survey = await getSurveyData();
          if (mounted && survey?.payload) {
            const name = survey.payload.full_name || survey.payload.fullName;
            if (name) setProfileName(name);
          }
        } catch (e) {}
      } catch (e) {
        if (mounted) {
          const now = Date.now();
          setCleanStartAt(now);
          recalcElapsed(now);
        }
      }
    })();
    return () => {
      mounted = false;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!cleanStartAt) return;
    if (timerRef.current) clearInterval(timerRef.current);
    recalcElapsed(cleanStartAt);
    timerRef.current = setInterval(() => recalcElapsed(cleanStartAt), 1000);
    return () => timerRef.current && clearInterval(timerRef.current);
  }, [cleanStartAt]);

  const handleRestart = () => {
    Alert.alert('נשברתי?', 'נאתחל את המונה ונצא לדרך מחדש.', [
      { text: 'ביטול', style: 'cancel' },
      {
        text: 'אפס וממשיך',
        style: 'destructive',
        onPress: async () => {
          // Record current streak before resetting
          try {
            const { setCleanStart, getPersonalBest, setPersonalBest, recordRelapse } = require('../lib/persistence');
            
            // Calculate current streak
            if (cleanStartAt) {
              const currentStreak = elapsed.days;
              
              // Update personal best if current streak is higher
              const personalBest = await getPersonalBest();
              if (currentStreak > personalBest) {
                await setPersonalBest(currentStreak);
              }
              
              // Record the relapse with the streak length
              await recordRelapse(currentStreak);
            }
            
            // Reset to now
            const now = Date.now();
            setCleanStartAt(now);
            recalcElapsed(now);
            await setCleanStart(new Date(now).toISOString());
          } catch (e) {
            console.warn('Error recording relapse:', e);
          }
        },
      },
    ]);
  };

  const handleTimerTap = () => {
    if (tapTimeoutRef.current) clearTimeout(tapTimeoutRef.current);
    
    const newCount = timerTapCount + 1;
    setTimerTapCount(newCount);
    
    if (newCount === 4) {
      Vibration.vibrate([0, 50, 100, 50]);
      setEditDays(String(elapsed.days));
      setShowEditModal(true);
      setTimerTapCount(0);
    } else {
      tapTimeoutRef.current = setTimeout(() => setTimerTapCount(0), 2000);
    }
  };

  const handleSaveEditTime = async () => {
    const days = parseInt(editDays, 10);
    if (isNaN(days) || days < 0) {
      Alert.alert('שגיאה', 'אנא הזן מספר ימים תקין');
      return;
    }

    try {
      const { setCleanStart } = require('../lib/persistence');
      const newStartDate = new Date();
      // Set to midnight of X days ago to get clean day count
      newStartDate.setHours(0, 0, 0, 0);
      newStartDate.setDate(newStartDate.getDate() - days);
      
      const newStartMs = newStartDate.getTime();
      await setCleanStart(newStartDate.toISOString());
      
      // Clear existing interval
      if (timerRef.current) clearInterval(timerRef.current);
      
      // Update state which will trigger useEffect to restart interval
      setCleanStartAt(newStartMs);
      
      setShowEditModal(false);
      Vibration.vibrate(50);
      Alert.alert('עודכן', `הזמן עודכן ל-${days} ימים`);
    } catch (error) {
      Alert.alert('שגיאה', 'לא ניתן לעדכן את הזמן');
    }
  };

  const handleActionPress = (action) => {
    if (action.disabled) {
      Alert.alert('בקרוב', 'משימות ואימון/מדיטציה יגיעו בהמשך.');
      return;
    }
    Vibration.vibrate(50);
    if (typeof action.action === 'function') action.action();
  };

  const quickActions = [
    { id: 1, label: 'שיעורים', emoji: '📚', color: ['#22c55e', '#16a34a'], action: () => navigation.navigate('Lessons') },
    { id: 2, label: 'אימון ומדיטציה', emoji: '🧘', color: ['#f59e0b', '#d97706'], action: () => navigation.navigate('Meditation') },
    { id: 3, label: 'נשברתי', emoji: '🔄', color: ['#fb923c', '#ea580c'], action: handleRestart },
    { id: 4, label: 'קהילה', emoji: '🤝', color: ['#10b981', '#059669'], action: () => { setActiveTab('community'); navigation.navigate('Community'); } },
  ];

  const weekData = weekDays.map((label, idx) => ({ label, done: idx < (elapsed.days % 7) }));

  return (
    <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              { opacity: fadeAnim },
              { transform: [{ scale: scaleAnim.interpolate({ inputRange: [0.95, 1], outputRange: [0.9, 1] }) }] },
            ]}
          >
            <TopStatusCard
              days={elapsed.days}
              timer={`${pad(elapsed.hours)}:${pad(elapsed.minutes)}:${pad(elapsed.seconds)}`}
              startDate={cleanStartAt ? formatDate(cleanStartAt) : '--.--.----'}
              profileName={profileName}
              onTimerPress={handleTimerTap}
            />
          </Animated.View>

          <WeeklyOverview data={weekData} />

          <Animated.View style={[styles.quickActionsContainer, { opacity: fadeAnim }]}>
            <View style={styles.quickActionsRow}>
              {quickActions.map((action) => (
                <TouchableOpacity
                  key={action.id}
                  activeOpacity={0.85}
                  onPress={() => handleActionPress(action)}
                  disabled={action.disabled && !action.action}
                  style={[styles.quickActionButton, action.disabled && styles.actionCardDisabled]}
                >
                  <LinearGradient colors={action.color} style={styles.quickActionGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                    <Text style={styles.actionEmojiSmall}>{action.emoji}</Text>
                  </LinearGradient>
                  <Text style={styles.quickActionLabel} numberOfLines={1}>{action.label.replace(' (בקרוב)', '')}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>

          <UpcomingLessons />

          <View style={{ height: 100 }} />
        </ScrollView>

        <Modal visible={showEditModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>עריכת זמן (אדמין)</Text>
              <Text style={styles.modalSubtitle}>הזן כמה ימים נקיים להציג</Text>
              
              <TextInput
                value={editDays}
                onChangeText={setEditDays}
                placeholder="מספר ימים"
                placeholderTextColor="#64748b"
                keyboardType="number-pad"
                style={styles.modalInput}
                textAlign="center"
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalButtonSave}
                  onPress={handleSaveEditTime}
                >
                  <LinearGradient
                    colors={['#a855f7', '#6366f1']}
                    style={styles.modalButtonGradient}
                  >
                    <Text style={styles.modalButtonText}>שמור</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalButtonCancel}
                  onPress={() => setShowEditModal(false)}
                >
                  <Text style={styles.modalButtonCancelText}>ביטול</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <View style={styles.navBar}>
          <LinearGradient colors={['rgba(30,41,59,0.98)', 'rgba(15,23,42,0.98)']} style={styles.navGradient}>
            <TouchableOpacity style={styles.navItem} onPress={() => { Vibration.vibrate(30); setActiveTab('settings'); navigation.navigate('Settings'); }}>
              <View style={[styles.iconContainer, activeTab === 'settings' && styles.activeIconContainer]}>
                <Ionicons name={activeTab === 'settings' ? 'settings' : 'settings-outline'} size={26} color={activeTab === 'settings' ? '#a855f7' : '#94a3b8'} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem} onPress={() => { Vibration.vibrate(30); setActiveTab('map'); navigation.navigate('RoadMap'); }}>
              <View style={[styles.iconContainer, activeTab === 'map' && styles.activeIconContainer]}>
                <Ionicons name={activeTab === 'map' ? 'map' : 'map-outline'} size={26} color={activeTab === 'map' ? '#a855f7' : '#94a3b8'} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem} onPress={() => { Vibration.vibrate(30); setActiveTab('home'); }}>
              <View style={[styles.iconContainer, activeTab === 'home' && styles.activeIconContainer]}>
                <Ionicons name={activeTab === 'home' ? 'home' : 'home-outline'} size={28} color={activeTab === 'home' ? '#a855f7' : '#94a3b8'} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem} onPress={() => { Vibration.vibrate(30); setActiveTab('community'); navigation.navigate('Community'); }}>
              <View style={[styles.iconContainer, activeTab === 'community' && styles.activeIconContainer]}>
                <Ionicons name={activeTab === 'community' ? 'people' : 'people-outline'} size={26} color={activeTab === 'community' ? '#a855f7' : '#94a3b8'} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem} onPress={() => { Vibration.vibrate(30); setActiveTab('progress'); navigation.navigate('Progress'); }}>
              <View style={[styles.iconContainer, activeTab === 'progress' && styles.activeIconContainer]}>
                <Ionicons name={activeTab === 'progress' ? 'stats-chart' : 'stats-chart-outline'} size={26} color={activeTab === 'progress' ? '#a855f7' : '#94a3b8'} />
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
  scrollView: { flex: 1 },
  scrollContent: { paddingTop: 20, paddingBottom: 120, gap: 20 },

  topCardWrapper: {
    marginHorizontal: 20,
    borderRadius: 26,
    overflow: 'hidden',
    shadowColor: '#5b21b6',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 14,
  },
  topOuterGradient: { padding: 1, borderRadius: 26 },
  topCard: {
    borderRadius: 24,
    overflow: 'hidden',
    padding: 18,
    backgroundColor: 'rgba(12,16,35,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  topHeaderRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  topOverline: { color: '#c7d2fe', fontFamily: 'Inter_600SemiBold', fontSize: 14, writingDirection: 'rtl', letterSpacing: 0.2 },
  topChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(96,165,250,0.18)',
    color: '#e0f2fe',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },
  ringRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 18 },
  ringContainer: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  ringGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(124,58,237,0.2)',
    opacity: 0.4,
  },
  ringDays: {
    position: 'absolute',
    color: '#fff',
    fontFamily: 'Inter_700Bold',
    fontSize: 38,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  ringLabel: { position: 'absolute', bottom: 26, color: '#cbd5e1', fontFamily: 'Inter_500Medium', fontSize: 13, letterSpacing: 0.2 },
  timerBlock: { flex: 1, alignItems: 'flex-start', gap: 6 },
  timerValue: { color: '#e0e7ff', fontFamily: 'Inter_700Bold', fontSize: 24, letterSpacing: 1 },
  timerLabel: { color: '#a5b4fc', fontFamily: 'Inter_500Medium', fontSize: 12, writingDirection: 'rtl', letterSpacing: 0.2 },
  dateRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, marginTop: 6 },
  dateDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#a855f7' },
  dateText: { color: '#cbd5e1', fontFamily: 'Inter_500Medium', fontSize: 13, writingDirection: 'rtl', letterSpacing: 0.2 },

  weekWrapper: { marginHorizontal: 20 },
  weekCard: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(15,23,42,0.8)',
  },
  weekHeader: { marginBottom: 10 },
  weekTitle: { color: '#ffffff', fontFamily: 'Inter_700Bold', fontSize: 16, writingDirection: 'rtl', letterSpacing: -0.3 },
  weekSubtitle: { color: '#cbd5e1', fontFamily: 'Inter_400Regular', fontSize: 12, writingDirection: 'rtl', letterSpacing: 0.2 },
  weekDaysRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginVertical: 12 },
  dayPill: {
    width: (width - 40 - 16) / 7,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPillDone: { backgroundColor: 'rgba(16,185,129,0.18)', borderColor: 'rgba(16,185,129,0.4)' },
  dayLetter: { color: '#cbd5e1', fontFamily: 'Inter_600SemiBold', fontSize: 14, letterSpacing: 0.2 },
  dayLetterDone: { color: '#10b981' },
  weekProgressBar: {
    height: 10,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 6,
  },
  weekProgressFill: { height: '100%', backgroundColor: '#22c55e' },
  weekFootnote: { color: '#94a3b8', fontFamily: 'Inter_400Regular', fontSize: 12, textAlign: 'right', writingDirection: 'rtl', letterSpacing: 0.2 },

  quickActionsContainer: { paddingHorizontal: 20 },
  quickActionsRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', gap: 12 },
  quickActionButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    paddingVertical: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 8,
  },
  quickActionGradient: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  actionEmojiSmall: { fontSize: 22 },
  quickActionLabel: { color: '#e2e8f0', fontFamily: 'Inter_600SemiBold', fontSize: 13, writingDirection: 'rtl', letterSpacing: 0.2 },
  actionCardDisabled: { opacity: 0.6 },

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

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: 'rgba(15,23,42,0.98)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.3)',
  },
  modalTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 8,
    writingDirection: 'rtl',
  },
  modalSubtitle: {
    color: '#94a3b8',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    writingDirection: 'rtl',
  },
  modalInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.3)',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    color: '#ffffff',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 18,
    marginBottom: 20,
  },
  modalButtons: {
    gap: 12,
  },
  modalButtonSave: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  modalButtonGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    writingDirection: 'rtl',
  },
  modalButtonCancel: {
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  modalButtonCancelText: {
    color: '#94a3b8',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    writingDirection: 'rtl',
  },
});

