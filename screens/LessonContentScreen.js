import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function LessonContentScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { lesson } = route.params || {};
  const [userName, setUserName] = useState('');

  useEffect(() => {
    loadUserName();
  }, []);

  const loadUserName = async () => {
    try {
      const { getSurveyData } = require('../lib/persistence');
      const survey = await getSurveyData();
      if (survey?.payload) {
        const name = survey.payload.full_name || survey.payload.fullName || 'מלך';
        setUserName(name);
      }
    } catch (e) {
      setUserName('מלך');
    }
  };

  const handleComplete = async () => {
    try {
      const { saveLessonProgress } = require('../lib/persistence');
      await saveLessonProgress(lesson.stageId, lesson.id, true);
    } catch (e) {
      console.error('Failed to save progress:', e);
    }
    navigation.goBack();
  };

  if (!lesson || !lesson.content) {
    return (
      <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>לא נמצא תוכן שיעור</Text>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.errorButton}>
              <Text style={styles.errorButtonText}>חזור</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const { content } = lesson;

  return (
    <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-forward" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{lesson.title}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Greeting */}
          {content.greeting && (
            <View style={styles.greetingCard}>
              <Text style={styles.greetingText}>
                {content.greeting.replace('מלך\\שם', userName || 'מלך')}
              </Text>
            </View>
          )}

          {/* Intro */}
          {content.intro && (
            <View style={styles.section}>
              <Text style={styles.bodyText}>{content.intro}</Text>
            </View>
          )}

          {/* Sections */}
          {content.sections && content.sections.map((section, idx) => (
            <View key={idx} style={styles.section}>
              {section.subtitle && (
                <Text style={styles.sectionTitle}>{section.subtitle}</Text>
              )}
              
              {section.text && (
                <Text style={styles.bodyText}>{section.text}</Text>
              )}

              {section.bullets && (
                <View style={styles.bulletContainer}>
                  {section.bullets.map((bullet, bulletIdx) => (
                    <View key={bulletIdx} style={styles.bulletItem}>
                      <View style={styles.bulletDot} />
                      <View style={styles.bulletTextContainer}>
                        {bullet.title && (
                          <Text style={styles.bulletTitle}>{bullet.title}</Text>
                        )}
                        {bullet.description && (
                          <Text style={styles.bulletDescription}>{bullet.description}</Text>
                        )}
                        {bullet.text && (
                          <Text style={styles.bulletText}>{bullet.text}</Text>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {section.conclusion && (
                <View style={styles.conclusionBox}>
                  <Text style={styles.conclusionText}>{section.conclusion}</Text>
                </View>
              )}

              {section.closing && (
                <Text style={styles.closingText}>{section.closing}</Text>
              )}
            </View>
          ))}

          {/* Conclusion */}
          {content.conclusion && (
            <View style={styles.conclusionCard}>
              <LinearGradient
                colors={['rgba(168, 85, 247, 0.2)', 'rgba(67, 217, 255, 0.1)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.conclusionGradient}
              >
                <Text style={styles.conclusionMainText}>{content.conclusion}</Text>
              </LinearGradient>
            </View>
          )}

          {/* Complete Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleComplete}
            style={styles.completeButtonWrapper}
          >
            <LinearGradient
              colors={['#a855f7', '#7c3aed']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.completeButton}
            >
              <Text style={styles.completeButtonText}>המשך</Text>
              <Ionicons name="checkmark-circle" size={22} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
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
  headerTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    color: '#fff',
    writingDirection: 'rtl',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: { width: 40 },

  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 20,
  },

  greetingCard: {
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.2)',
    borderRadius: 18,
    padding: 18,
  },
  greetingText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: '#c084fc',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 24,
  },

  section: {
    gap: 12,
  },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    color: '#fff',
    writingDirection: 'rtl',
    textAlign: 'right',
    marginBottom: 8,
  },
  bodyText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#cbd5e1',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 26,
  },

  bulletContainer: {
    gap: 16,
    marginTop: 8,
  },
  bulletItem: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 12,
  },
  bulletDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#a855f7',
    marginTop: 8,
  },
  bulletTextContainer: {
    flex: 1,
    gap: 4,
  },
  bulletTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
    color: '#e0e7ff',
    writingDirection: 'rtl',
    textAlign: 'right',
  },
  bulletDescription: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#cbd5e1',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 22,
  },
  bulletText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#cbd5e1',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 22,
  },

  conclusionBox: {
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.15)',
  },
  conclusionText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: '#93c5fd',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 22,
  },

  closingText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#94a3b8',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 22,
    fontStyle: 'italic',
  },

  conclusionCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 8,
  },
  conclusionGradient: {
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
  },
  conclusionMainText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: '#e0e7ff',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 24,
  },

  completeButtonWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 12,
  },
  completeButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  completeButtonText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: '#fff',
  },

  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  errorText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: '#94a3b8',
  },
  errorButton: {
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  errorButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: '#a855f7',
  },
});
