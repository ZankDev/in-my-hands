import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

export default function UpcomingLessons() {
  const navigation = useNavigation();
  const [upcomingLessons, setUpcomingLessons] = useState([]);
  const [progress, setProgress] = useState({});
  const [completedCount, setCompletedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    loadUpcomingLessons();
    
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

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadUpcomingLessons();
    });
    return unsubscribe;
  }, [navigation]);

  const loadUpcomingLessons = async () => {
    try {
      const { getLessonProgress } = require('../lib/persistence');
      const p = await getLessonProgress();
      setProgress(p || {});

      const lessonsData = require('../assets/lessons.json');
      const allLessons = [];
      
      lessonsData.stages.forEach((stage) => {
        stage.lessons.forEach((lesson) => {
          allLessons.push({ ...lesson, stageId: stage.id, stageName: stage.title });
        });
      });

      const completed = allLessons.filter((lesson) => p[lesson.stageId]?.[lesson.id]?.completed).length;
      setCompletedCount(completed);
      setTotalCount(allLessons.length);

      const upcoming = allLessons
        .filter((lesson) => !p[lesson.stageId]?.[lesson.id]?.completed)
        .slice(0, 5);

      setUpcomingLessons(upcoming);
    } catch (e) {
      console.error('Failed to load upcoming lessons:', e);
    }
  };

  const getLessonIcon = (type) => {
    switch (type) {
      case 'quiz': return 'help-circle-outline';
      case 'commitment': return 'create-outline';
      case 'guided_imagery': return 'eye-outline';
      default: return 'book-outline';
    }
  };

  const handleLessonPress = (lesson) => {
    if (lesson.type === 'quiz') {
      navigation.navigate('Quiz', { lesson });
    } else if (lesson.type === 'commitment') {
      navigation.navigate('LessonCommitment', { lesson });
    } else if (lesson.type === 'guided_imagery') {
      navigation.navigate('GuidedImagery', { lesson });
    } else {
      navigation.navigate('LessonContent', { lesson });
    }
  };

  if (upcomingLessons.length === 0) {
    return null;
  }

  return (
    <Animated.View 
      style={[
        styles.container, 
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
      ]}
    >
      <View style={styles.headerSection}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.navigate('Lessons')}
            style={styles.viewAllButton}
          >
            <Text style={styles.viewAllText}>הכל</Text>
            <Ionicons name="chevron-back" size={16} color="#a855f7" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Ionicons name="school-outline" size={24} color="#a855f7" />
            <Text style={styles.title}>השיעורים הבאים</Text>
          </View>
        </View>

        <View style={styles.progressStatsWrapper}>
          <LinearGradient
            colors={['rgba(168, 85, 247, 0.2)', 'rgba(124, 58, 237, 0.15)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.progressStats}
          >
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{completedCount}</Text>
              <Text style={styles.statLabel}>הושלמו</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalCount - completedCount}</Text>
              <Text style={styles.statLabel}>נותרו</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{Math.round((completedCount / totalCount) * 100)}%</Text>
              <Text style={styles.statLabel}>התקדמות</Text>
            </View>
          </LinearGradient>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {upcomingLessons.map((lesson, index) => (
          <TouchableOpacity
            key={`${lesson.stageId}-${lesson.id}`}
            activeOpacity={0.7}
            onPress={() => handleLessonPress(lesson)}
          >
            <LinearGradient
              colors={['rgba(168, 85, 247, 0.08)', 'rgba(124, 58, 237, 0.05)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.lessonCard}
            >
              <View style={styles.numberBadge}>
                <Text style={styles.numberText}>{index + 1}</Text>
              </View>

              <View style={styles.iconContainer}>
                <Ionicons name={getLessonIcon(lesson.type)} size={32} color="#a855f7" />
              </View>
              
              <Text style={styles.lessonTitle} numberOfLines={2}>
                {lesson.title}
              </Text>
              
              <View style={styles.typeBadge}>
                <Text style={styles.typeText}>
                  {lesson.type === 'quiz' ? '🧠 טריוויה' : 
                   lesson.type === 'commitment' ? '✍️ התחייבות' :
                   lesson.type === 'guided_imagery' ? '👁️ דמיון מודרך' : '📖 שיעור'}
                </Text>
              </View>

              <View style={styles.stageTag}>
                <Text style={styles.stageText}>{lesson.stageName || `שלב ${lesson.stageId}`}</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  headerSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 16,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 24,
    color: '#fff',
    writingDirection: 'rtl',
    letterSpacing: -0.5,
  },
  viewAllButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
  },
  viewAllText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
    color: '#a855f7',
    letterSpacing: 0.2,
  },
  progressStatsWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  progressStats: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.25)',
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
  },
  statItem: {
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontFamily: 'Inter_900Black',
    fontSize: 28,
    color: '#fff',
    letterSpacing: -1,
  },
  statLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: '#a0aec0',
    writingDirection: 'rtl',
    letterSpacing: 0.3,
  },
  statDivider: {
    width: 1,
    height: 44,
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  lessonCard: {
    width: 180,
    padding: 20,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: 'rgba(168, 85, 247, 0.25)',
    alignItems: 'center',
    gap: 16,
    minHeight: 220,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  numberBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(168, 85, 247, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(168, 85, 247, 0.4)',
  },
  numberText: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 14,
    color: '#a855f7',
    letterSpacing: -0.5,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(168, 85, 247, 0.3)',
  },
  lessonTitle: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 16,
    color: '#fff',
    writingDirection: 'rtl',
    textAlign: 'center',
    lineHeight: 22,
    letterSpacing: -0.3,
  },
  typeBadge: {
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
  },
  typeText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    color: '#e9d5ff',
    letterSpacing: 0.3,
  },
  stageTag: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.25)',
  },
  stageText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    color: '#93c5fd',
    letterSpacing: 0.2,
  },
});
