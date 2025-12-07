import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function LessonsScreen() {
  const navigation = useNavigation();
  const [lessonsData, setLessonsData] = useState(null);
  const [currentStage, setCurrentStage] = useState(null);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    loadLessons();
    loadProgress();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadProgress();
    });
    return unsubscribe;
  }, [navigation]);

  const loadProgress = async () => {
    try {
      const { getLessonProgress } = require('../lib/persistence');
      const p = await getLessonProgress();
      setProgress(p || {});
    } catch (e) {
      console.error('Failed to load progress:', e);
    }
  };

  const loadLessons = async () => {
    try {
      const data = require('../assets/lessons.json');
      setLessonsData(data);
      if (data.stages && data.stages.length > 0) {
        setCurrentStage(data.stages[0]);
      }
    } catch (e) {
      console.error('Failed to load lessons:', e);
    }
  };

  const isLessonCompleted = (stageId, lessonId) => {
    return progress[stageId]?.[lessonId]?.completed || false;
  };

  const getCompletedCount = () => {
    if (!currentStage || !progress[currentStage.id]) return 0;
    return Object.keys(progress[currentStage.id]).filter(
      (lessonId) => progress[currentStage.id][lessonId]?.completed
    ).length;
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

  const getLessonIcon = (type) => {
    switch (type) {
      case 'quiz':
        return 'help-circle';
      case 'commitment':
        return 'create';
      case 'guided_imagery':
        return 'eye';
      default:
        return 'book';
    }
  };

  if (!currentStage) {
    return (
      <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>טוען שיעורים...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-forward" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>השיעורים שלי</Text>
            <Text style={styles.headerSubtitle}>{currentStage.title}</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        {/* Stage Info Card */}
        <View style={styles.stageCardWrapper}>
          <LinearGradient
            colors={['rgba(168, 85, 247, 0.08)', 'rgba(124, 58, 237, 0.05)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.stageCard}
          >
            <Text style={styles.stageBadge}>שלב {currentStage.id}</Text>
            <Text style={styles.stageTitle}>{currentStage.title}</Text>
            <Text style={styles.stageDescription}>{currentStage.description}</Text>
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${Math.round((getCompletedCount() / currentStage.lessons.length) * 100)}%` }]} />
              </View>
              <Text style={styles.progressText}>{getCompletedCount()}/{currentStage.lessons.length} הושלמו</Text>
            </View>
          </LinearGradient>
        </View>

        {/* Lessons List */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {currentStage.lessons.map((lesson, index) => {
            const isCompleted = isLessonCompleted(currentStage.id, lesson.id);
            return (
            <TouchableOpacity
              key={lesson.id}
              activeOpacity={0.7}
              onPress={() => handleLessonPress(lesson)}
              style={styles.lessonCardWrapper}
            >
              <LinearGradient
                colors={isCompleted 
                  ? ['rgba(34, 197, 94, 0.12)', 'rgba(16, 185, 129, 0.08)']
                  : ['rgba(255, 255, 255, 0.04)', 'rgba(168, 85, 247, 0.03)']}
                style={styles.lessonCard}
              >
                <View style={[styles.lessonNumberBadge, isCompleted && styles.lessonNumberBadgeCompleted]}>
                  {isCompleted ? (
                    <Ionicons name="checkmark" size={22} color="#22c55e" />
                  ) : (
                    <Text style={styles.lessonNumber}>{index + 1}</Text>
                  )}
                </View>
                
                <View style={styles.lessonContent}>
                  <View style={styles.lessonHeader}>
                    <View style={styles.lessonTitleContainer}>
                      <Text style={styles.lessonTitle}>{lesson.title}</Text>
                      <View style={styles.lessonMeta}>
                        <Ionicons name={getLessonIcon(lesson.type)} size={14} color="#94a3b8" />
                        <Text style={styles.lessonType}>
                          {lesson.type === 'quiz' ? 'טריוויה' : 
                           lesson.type === 'commitment' ? 'התחייבות' :
                           lesson.type === 'guided_imagery' ? 'דמיון מודרך' : 'תוכן'}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.chevronContainer}>
                      <Ionicons name="chevron-back" size={20} color="#a855f7" />
                    </View>
                  </View>
                  
                  {lesson.type === 'quiz' && lesson.questions && (
                    <Text style={styles.lessonSubtitle}>
                      {lesson.questions.length} שאלות
                    </Text>
                  )}
                  {isCompleted && (
                    <View style={styles.completedBadge}>
                      <Ionicons name="checkmark-circle" size={14} color="#22c55e" />
                      <Text style={styles.completedText}>הושלם</Text>
                    </View>
                  )}
                </View>
              </LinearGradient>
            </TouchableOpacity>
            );
          })}
        </ScrollView>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: 'Inter_900Black',
    fontSize: 32,
    color: '#fff',
    writingDirection: 'rtl',
    letterSpacing: -1,
  },
  headerSubtitle: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    color: '#a0aec0',
    writingDirection: 'rtl',
    marginTop: 4,
    letterSpacing: 0.2,
  },
  headerSpacer: {
    width: 40,
  },

  stageCardWrapper: {
    marginHorizontal: 20,
    marginBottom: 28,
    borderRadius: 28,
    overflow: 'hidden',
  },
  stageCard: {
    padding: 28,
    borderWidth: 1.5,
    borderColor: 'rgba(168, 85, 247, 0.3)',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  stageBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
    color: '#c084fc',
    marginBottom: 14,
    letterSpacing: 0.5,
  },
  stageTitle: {
    fontFamily: 'Inter_900Black',
    fontSize: 24,
    color: '#fff',
    writingDirection: 'rtl',
    letterSpacing: -0.5,
  },
  stageDescription: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#cbd5e1',
    writingDirection: 'rtl',
    lineHeight: 22,
    marginTop: 8,
    letterSpacing: 0.2,
  },
  progressContainer: {
    gap: 10,
    marginTop: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#a855f7',
    borderRadius: 4,
  },
  progressText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
    color: '#c084fc',
    writingDirection: 'rtl',
    letterSpacing: 0.3,
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 14,
  },

  lessonCardWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
  },
  lessonCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(168, 85, 247, 0.2)',
    gap: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  lessonNumberBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(168, 85, 247, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonNumber: {
    fontFamily: 'Inter_900Black',
    fontSize: 20,
    color: '#a855f7',
    letterSpacing: -0.5,
  },
  lessonNumberBadgeCompleted: {
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
    borderColor: 'rgba(34, 197, 94, 0.4)',
  },
  lessonContent: {
    flex: 1,
  },
  lessonHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lessonTitleContainer: {
    flex: 1,
    gap: 4,
  },
  lessonTitle: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 18,
    color: '#fff',
    writingDirection: 'rtl',
    letterSpacing: -0.3,
  },
  lessonMeta: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  lessonType: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: '#a0aec0',
    letterSpacing: 0.2,
  },
  lessonSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#cbd5e1',
    writingDirection: 'rtl',
    marginTop: 4,
  },
  chevronContainer: {
    marginLeft: 8,
  },
  completedBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },
  completedText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
    color: '#22c55e',
    letterSpacing: 0.3,
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: '#94a3b8',
  },
});
