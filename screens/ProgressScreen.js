import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function ProgressScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('progress');
  const [selectedPeriod, setSelectedPeriod] = useState('week'); // week, month, year
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cleanDays, setCleanDays] = useState(0);
  const [personalBest, setPersonalBest] = useState(0);
  const [timeSaved, setTimeSaved] = useState(0);
  const [moneySaved, setMoneySaved] = useState(0);
  const [weeklyData, setWeeklyData] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    loadProgressData();
  }, []);

  const loadProgressData = async () => {
    try {
      const { getCleanStart, getSurveyData, getPersonalBest, setPersonalBest } = require('../lib/persistence');
      
      // Get clean start date
      const cleanStartStr = await getCleanStart();
      let currentCleanDays = 0;
      
      if (cleanStartStr) {
        const startDate = new Date(cleanStartStr);
        const now = new Date();
        const diffMs = now - startDate;
        currentCleanDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      }
      
      setCleanDays(currentCleanDays);
      
      // Get and update personal best
      let storedPersonalBest = await getPersonalBest();
      if (currentCleanDays > storedPersonalBest) {
        storedPersonalBest = currentCleanDays;
        await setPersonalBest(currentCleanDays);
      }
      setPersonalBest(storedPersonalBest);
      
      // Get survey data for calculations
      const surveyData = await getSurveyData();
      const avgHoursPerDay = surveyData?.q2 || 1; // Default to 1 hour
      const avgCostPerMonth = surveyData?.q4 || 0; // Default to 0 ₪
      
      // Calculate time saved (hours)
      const hoursSaved = Math.floor(currentCleanDays * avgHoursPerDay);
      setTimeSaved(hoursSaved);
      
      // Calculate money saved (₪)
      const dailyCost = avgCostPerMonth / 30;
      const totalMoneySaved = Math.floor(currentCleanDays * dailyCost);
      setMoneySaved(totalMoneySaved);
      
      // Generate weekly data
      const weekDays = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
      const daysInWeek = currentCleanDays % 7;
      const generatedWeeklyData = weekDays.map((day, idx) => ({
        day,
        completed: idx < daysInWeek,
        percentage: idx < daysInWeek ? 100 : (idx === daysInWeek ? 50 : 0),
      }));
      setWeeklyData(generatedWeeklyData);
      
      // Calculate achievements
      const calculatedAchievements = [
        { 
          title: 'יום ראשון', 
          description: 'השלמת את היום הראשון', 
          icon: '🌟', 
          unlocked: currentCleanDays >= 1,
          days: 1,
        },
        { 
          title: 'שבוע ראשון', 
          description: 'עברת שבוע שלם', 
          icon: '🎯', 
          unlocked: currentCleanDays >= 7,
          days: 7,
        },
        { 
          title: 'חודש ראשון', 
          description: '30 ימים נקיים', 
          icon: '🏆', 
          unlocked: currentCleanDays >= 30,
          days: 30,
        },
        { 
          title: 'מאסטר', 
          description: '90 ימים ללא הפרעות', 
          icon: '👑', 
          unlocked: currentCleanDays >= 90,
          days: 90,
        },
      ];
      setAchievements(calculatedAchievements);
      
    } catch (error) {
      console.warn('Failed to load progress data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProgressData();
    setRefreshing(false);
  };

  const stats = [
    { label: 'ימים נקיים', value: cleanDays.toString(), icon: '🔥', color: ['#f59e0b', '#d97706'] },
    { label: 'שיא אישי', value: personalBest.toString(), icon: '🏆', color: ['#a855f7', '#7c3aed'] },
    { label: 'זמן שנחסך', value: timeSaved.toString(), unit: 'שעות', icon: '⏱️', color: ['#10b981', '#059669'] },
    { label: 'כסף שנחסך', value: moneySaved.toString(), unit: '₪', icon: '💰', color: ['#3b82f6', '#2563eb'] },
  ];

  if (loading) {
    return (
      <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#a855f7" />
            <Text style={styles.loadingText}>טוען נתונים...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <Text style={styles.headerTitle}>ההתקדמות שלי</Text>
        </Animated.View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#a855f7"
              colors={['#a855f7']}
            />
          }
        >
          {/* Stats Grid */}
          <Animated.View style={[styles.statsGrid, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
            {stats.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                <LinearGradient
                  colors={stat.color}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.statGradient}
                >
                  <Text style={styles.statIcon}>{stat.icon}</Text>
                  <View style={styles.statInfo}>
                    <Text style={styles.statValue}>
                      {stat.value}
                      {stat.unit && <Text style={styles.statUnit}> {stat.unit}</Text>}
                    </Text>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                  </View>
                </LinearGradient>
              </View>
            ))}
          </Animated.View>

          {/* Weekly Progress */}
          <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
            <Text style={styles.sectionTitle}>פעילות שבועית</Text>
            <View style={styles.weeklyCard}>
              <LinearGradient
                colors={['rgba(30,41,59,0.8)', 'rgba(15,23,42,0.8)']}
                style={styles.weeklyGradient}
              >
                <View style={styles.weeklyGrid}>
                  {weeklyData.map((item, index) => (
                    <View key={index} style={styles.dayItem}>
                      <View style={styles.dayBarContainer}>
                        <View
                          style={[
                            styles.dayBar,
                            {
                              height: `${item.percentage}%`,
                              backgroundColor: item.completed ? '#10b981' : '#334155',
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.dayLabel}>{item.day}</Text>
                      {item.completed && (
                        <Ionicons name="checkmark-circle" size={16} color="#10b981" />
                      )}
                    </View>
                  ))}
                </View>
              </LinearGradient>
            </View>
          </Animated.View>

          {/* Achievements */}
          <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
            <Text style={styles.sectionTitle}>הישגים</Text>
            <View style={styles.achievementsContainer}>
              {achievements.map((achievement, index) => (
                <View
                  key={index}
                  style={[
                    styles.achievementCard,
                    !achievement.unlocked && styles.achievementLocked,
                  ]}
                >
                  <LinearGradient
                    colors={
                      achievement.unlocked
                        ? ['rgba(168,85,247,0.2)', 'rgba(99,102,241,0.2)']
                        : ['rgba(30,41,59,0.6)', 'rgba(15,23,42,0.6)']
                    }
                    style={styles.achievementGradient}
                  >
                    <View style={styles.achievementIcon}>
                      <Text style={styles.achievementEmoji}>{achievement.icon}</Text>
                      {achievement.unlocked && (
                        <View style={styles.unlockedBadge}>
                          <Ionicons name="checkmark" size={12} color="#ffffff" />
                        </View>
                      )}
                    </View>
                    <View style={styles.achievementInfo}>
                      <Text
                        style={[
                          styles.achievementTitle,
                          !achievement.unlocked && styles.achievementTitleLocked,
                        ]}
                      >
                        {achievement.title}
                      </Text>
                      <Text
                        style={[
                          styles.achievementDescription,
                          !achievement.unlocked && styles.achievementDescriptionLocked,
                        ]}
                      >
                        {achievement.description}
                      </Text>
                    </View>
                    {!achievement.unlocked && (
                      <Ionicons name="lock-closed" size={20} color="#475569" />
                    )}
                  </LinearGradient>
                </View>
              ))}
            </View>
          </Animated.View>

          {/* Motivational Quote */}
          <Animated.View style={[styles.quoteCard, { opacity: fadeAnim }]}>
            <LinearGradient
              colors={['rgba(168,85,247,0.15)', 'rgba(99,102,241,0.15)']}
              style={styles.quoteGradient}
            >
              <Ionicons name="chatbubble-ellipses" size={32} color="#a855f7" style={styles.quoteIcon} />
              <Text style={styles.quoteText}>
                "כל יום הוא הזדמנות חדשה להיות גרסה טובה יותר של עצמך"
              </Text>
            </LinearGradient>
          </Animated.View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Navigation Bar */}
        <View style={styles.navBar}>
          <LinearGradient
            colors={['rgba(30,41,59,0.98)', 'rgba(15,23,42,0.98)']}
            style={styles.navGradient}
          >
            <TouchableOpacity
              style={styles.navItem}
              onPress={() => {
                setActiveTab('settings');
                navigation.navigate('Settings');
              }}
            >
              <View style={[styles.iconContainer, activeTab === 'settings' && styles.activeIconContainer]}>
                <Ionicons
                  name={activeTab === 'settings' ? 'settings' : 'settings-outline'}
                  size={26}
                  color={activeTab === 'settings' ? '#a855f7' : '#94a3b8'}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navItem}
              onPress={() => {
                setActiveTab('map');
                navigation.navigate('RoadMap');
              }}
            >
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

            <TouchableOpacity
              style={styles.navItem}
              onPress={() => {
                setActiveTab('community');
                navigation.navigate('Community');
              }}
            >
              <View style={[styles.iconContainer, activeTab === 'community' && styles.activeIconContainer]}>
                <Ionicons
                  name={activeTab === 'community' ? 'people' : 'people-outline'}
                  size={26}
                  color={activeTab === 'community' ? '#a855f7' : '#94a3b8'}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('progress')}>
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
  },
  scrollView: { flex: 1 },
  scrollContent: { paddingTop: 20, paddingHorizontal: 20 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: (width - 40 - 12) / 2,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  statGradient: {
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  statIcon: {
    fontSize: 40,
  },
  statInfo: {
    alignItems: 'center',
  },
  statValue: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
  },
  statUnit: {
    fontSize: 14,
  },
  statLabel: {
    color: '#f1f5f9',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    marginTop: 4,
    writingDirection: 'rtl',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    marginBottom: 12,
    writingDirection: 'rtl',
  },
  weeklyCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  weeklyGradient: {
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  weeklyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
  },
  dayItem: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  dayBarContainer: {
    height: 80,
    width: 24,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  dayBar: {
    width: '100%',
    borderRadius: 12,
  },
  dayLabel: {
    color: '#94a3b8',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    writingDirection: 'rtl',
  },
  achievementsContainer: {
    gap: 12,
  },
  achievementCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  achievementLocked: {
    opacity: 0.6,
  },
  achievementGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  achievementIcon: {
    position: 'relative',
  },
  achievementEmoji: {
    fontSize: 40,
  },
  unlockedBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    marginBottom: 4,
    writingDirection: 'rtl',
  },
  achievementTitleLocked: {
    color: '#94a3b8',
  },
  achievementDescription: {
    color: '#cbd5e1',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    writingDirection: 'rtl',
  },
  achievementDescriptionLocked: {
    color: '#64748b',
  },
  quoteCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
  },
  quoteGradient: {
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.3)',
  },
  quoteIcon: {
    marginBottom: 12,
  },
  quoteText: {
    color: '#e2e8f0',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    writingDirection: 'rtl',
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    marginTop: 16,
    writingDirection: 'rtl',
  },
});
