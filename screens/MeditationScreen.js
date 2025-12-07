import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle } from 'react-native-svg';
import { Audio } from 'expo-av';

const { width, height } = Dimensions.get('window');

const MEDITATION_SESSIONS = [
  {
    id: 1,
    title: 'נשימה מרגיעה',
    subtitle: 'טכניקת נשימה 4-7-8',
    duration: 5,
    icon: '🌬️',
    color: ['#3b82f6', '#1d4ed8'],
    type: 'breathing',
  },
  {
    id: 2,
    title: 'סריקת גוף',
    subtitle: 'הרגעה והתבוננות פנימית',
    duration: 10,
    icon: '🧘',
    color: ['#8b5cf6', '#6d28d9'],
    type: 'body-scan',
  },
  {
    id: 3,
    title: 'מדיטציית מיינדפולנס',
    subtitle: 'נוכחות והכרה',
    duration: 15,
    icon: '🌸',
    color: ['#ec4899', '#be185d'],
    type: 'mindfulness',
  },
  {
    id: 4,
    title: 'ויזואליזציה מונחית',
    subtitle: 'דמיון מודרך לשקט פנימי',
    duration: 12,
    icon: '🌅',
    color: ['#f59e0b', '#d97706'],
    type: 'visualization',
  },
];

function MeditationCard({ session, onPress }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={[styles.cardWrapper, { transform: [{ scale: scaleAnim }] }]}>
        <LinearGradient
          colors={session.color}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardGradient}
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardIcon}>{session.icon}</Text>
            <View style={styles.cardTextContainer}>
              <Text style={styles.cardTitle}>{session.title}</Text>
              <Text style={styles.cardSubtitle}>{session.subtitle}</Text>
            </View>
            <View style={styles.cardDuration}>
              <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.cardDurationText}>{session.duration} דק'</Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
}

function MeditationTimer({ session, onComplete, onBack }) {
  const [timeLeft, setTimeLeft] = useState(session.duration * 60);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const breatheAnim = useRef(new Animated.Value(0)).current;
  const soundRef = useRef(null);

  useEffect(() => {
    // Load background music
    const loadAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
        });

        const { sound } = await Audio.Sound.createAsync(
          require('../assets/No Copyright Meditation Music _ Music for Your Project - Copyright Free [pzJzz3S2OiM].mp3'),
          { shouldPlay: false, isLooping: true, rate: 0.9 }
        );
        soundRef.current = sound;
      } catch (error) {
        console.warn('Error loading meditation audio:', error);
      }
    };

    loadAudio();

    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => {});
      }
    };
  }, []);

  const toggleAudio = async () => {
    try {
      if (audioEnabled && soundRef.current) {
        await soundRef.current.pauseAsync();
      } else if (!audioEnabled && soundRef.current) {
        await soundRef.current.playAsync();
      }
      setAudioEnabled(!audioEnabled);
    } catch (error) {
      console.warn('Error toggling audio:', error);
    }
  };

  // Play audio when meditation starts
  useEffect(() => {
    const playAudio = async () => {
      try {
        if (isPlaying && audioEnabled && soundRef.current) {
          await soundRef.current.playAsync();
        } else if (!isPlaying && soundRef.current) {
          await soundRef.current.pauseAsync();
        }
      } catch (error) {
        console.warn('Error playing audio:', error);
      }
    };

    playAudio();
  }, [isPlaying, audioEnabled]);

  // Cleanup audio on unmount
  const handleBack = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
      }
    } catch (error) {
      console.warn('Error stopping audio:', error);
    }
    onBack();
  };

  useEffect(() => {
    // Breathing animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(breatheAnim, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    let interval;
    if (isPlaying && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsPlaying(false);
            onComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((session.duration * 60 - timeLeft) / (session.duration * 60)) * 100;
  const circumference = 2 * Math.PI * 110;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const breatheScale = breatheAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.15],
  });

  const breatheOpacity = breatheAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.3, 1, 0.3],
  });

  return (
    <LinearGradient colors={session.color} style={styles.timerContainer}>
      <SafeAreaView style={styles.timerSafe}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-forward" size={28} color="#fff" />
        </TouchableOpacity>

        <View style={styles.timerHeader}>
          <Text style={styles.timerTitle}>{session.title}</Text>
          <Text style={styles.timerSubtitle}>{session.subtitle}</Text>
        </View>

        <View style={styles.timerCenter}>
          <Animated.View
            style={[
              styles.breatheCircle,
              {
                transform: [{ scale: breatheScale }],
                opacity: breatheOpacity,
              },
            ]}
          />
          
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <Svg width={260} height={260}>
              <Circle
                cx={130}
                cy={130}
                r={110}
                stroke="rgba(255,255,255,0.15)"
                strokeWidth={12}
                fill="none"
              />
              <Circle
                cx={130}
                cy={130}
                r={110}
                stroke="#fff"
                strokeWidth={12}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 130 130)"
              />
            </Svg>
            <View style={styles.timerTextContainer}>
              <Text style={styles.timerIcon}>{session.icon}</Text>
              <Text style={styles.timerTime}>{formatTime(timeLeft)}</Text>
            </View>
          </Animated.View>
        </View>

        <View style={styles.timerControls}>
          <TouchableOpacity
            style={[styles.controlButton, !audioEnabled && styles.controlButtonMuted]}
            onPress={toggleAudio}
            activeOpacity={0.7}
          >
            <Ionicons
              name={audioEnabled ? 'volume-high' : 'volume-mute'}
              size={32}
              color={audioEnabled ? '#fff' : 'rgba(255,255,255,0.5)'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => setIsPlaying(!isPlaying)}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={48}
              color="#fff"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.breathingGuide}>
          <Animated.Text
            style={[
              styles.breathingText,
              { opacity: breatheOpacity },
            ]}
          >
            {breatheAnim._value < 0.5 ? 'נשוף לאט...' : 'נשום פנימה...'}
          </Animated.Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

export default function MeditationScreen({ navigation }) {
  const [selectedSession, setSelectedSession] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSessionComplete = () => {
    // TODO: Save meditation session to database
    setSelectedSession(null);
  };

  if (selectedSession) {
    return (
      <MeditationTimer
        session={selectedSession}
        onComplete={handleSessionComplete}
        onBack={() => setSelectedSession(null)}
      />
    );
  }

  return (
    <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.headerBackButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-forward" size={28} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>מדיטציה ואימון</Text>
              <Text style={styles.headerSubtitle}>הרגע קצת והתחבר לעצמך</Text>
            </View>
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.statsCard}>
              <LinearGradient
                colors={['rgba(59,130,246,0.2)', 'rgba(124,58,237,0.15)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statsGradient}
              >
                <BlurView intensity={40} tint="dark" style={styles.statsBlur}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>סשנים השבוע</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>דקות סה"כ</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>רצף ימים</Text>
                  </View>
                </BlurView>
              </LinearGradient>
            </View>

            <Text style={styles.sectionTitle}>בחר סשן מדיטציה</Text>

            {MEDITATION_SESSIONS.map((session) => (
              <MeditationCard
                key={session.id}
                session={session}
                onPress={() => setSelectedSession(session)}
              />
            ))}

            <View style={{ height: 40 }} />
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  headerBackButton: {
    padding: 8,
  },
  headerTextContainer: {
    flex: 1,
    marginRight: 12,
    alignItems: 'flex-end',
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    textAlign: 'right',
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
    textAlign: 'right',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  statsCard: {
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  statsGradient: {
    borderRadius: 16,
  },
  statsBlur: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-around',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'right',
  },
  cardWrapper: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardGradient: {
    borderRadius: 16,
  },
  cardContent: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 18,
  },
  cardIcon: {
    fontSize: 40,
    marginLeft: 16,
  },
  cardTextContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  cardTitle: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
    textAlign: 'right',
  },
  cardSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
    textAlign: 'right',
  },
  cardDuration: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  cardDurationText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
    marginRight: 4,
  },
  timerContainer: {
    flex: 1,
  },
  timerSafe: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  timerHeader: {
    alignItems: 'center',
    marginTop: 80,
    paddingHorizontal: 20,
  },
  timerTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    textAlign: 'center',
  },
  timerSubtitle: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
    textAlign: 'center',
  },
  timerCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  breatheCircle: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  timerTextContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerIcon: {
    fontSize: 60,
    marginBottom: 12,
  },
  timerTime: {
    fontSize: 48,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  timerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 40,
  },
  controlButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  controlButtonMuted: {
    opacity: 0.6,
  },
  breathingGuide: {
    alignItems: 'center',
    marginBottom: 60,
  },
  breathingText: {
    fontSize: 20,
    fontFamily: 'Inter_500Medium',
    color: '#fff',
  },
});
