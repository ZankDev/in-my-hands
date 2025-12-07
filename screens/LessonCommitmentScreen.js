import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function LessonCommitmentScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { lesson } = route.params || {};
  
  const [commitmentText, setCommitmentText] = useState('');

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

  const handleSubmit = async () => {
    if (!commitmentText.trim()) {
      Alert.alert('שים לב', 'אנא כתוב את ההתחייבות שלך לפני המשך');
      return;
    }

    try {
      // Save commitment to storage
      const { saveCommitment } = require('../lib/persistence');
      await saveCommitment(commitmentText);
      
      // Save lesson progress
      const { saveLessonProgress } = require('../lib/persistence');
      await saveLessonProgress(lesson.stageId, lesson.id, true);

      Alert.alert(
        '🎉 מעולה!',
        'ההתחייבות שלך נשמרה. זה הצעד הראשון לשינוי אמיתי.',
        [
          {
            text: 'המשך',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (e) {
      console.error('Failed to save commitment:', e);
      Alert.alert('שגיאה', 'לא ניתן לשמור את ההתחייבות. נסה שוב.');
    }
  };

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
          {/* Intro */}
          {content.intro && (
            <View style={styles.introCard}>
              <Text style={styles.introText}>{content.intro}</Text>
            </View>
          )}

          {/* Guidelines */}
          {content.guidelines && (
            <View style={styles.guidelinesSection}>
              <Text style={styles.sectionTitle}>איך כותבים התחייבות?</Text>
              {content.guidelines.map((guideline, idx) => (
                <View key={idx} style={styles.guidelineCard}>
                  <View style={styles.guidelineHeader}>
                    <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
                    <Text style={styles.guidelineTitle}>{guideline.title}</Text>
                  </View>
                  {guideline.example && (
                    <Text style={styles.guidelineExample}>{guideline.example}</Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Prompt */}
          {content.prompt && (
            <View style={styles.promptCard}>
              <Text style={styles.promptText}>{content.prompt}</Text>
            </View>
          )}

          {/* Text Input */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>ההתחייבות שלי:</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="אני, [השם שלך], מתחייב..."
                placeholderTextColor="#64748b"
                value={commitmentText}
                onChangeText={setCommitmentText}
                multiline
                numberOfLines={4}
                textAlign="right"
                maxLength={500}
              />
            </View>
            <Text style={styles.charCount}>
              {commitmentText.length}/500 תווים
            </Text>
          </View>

          {/* Conclusion */}
          {content.conclusion && (
            <View style={styles.conclusionCard}>
              <LinearGradient
                colors={['rgba(168, 85, 247, 0.2)', 'rgba(67, 217, 255, 0.1)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.conclusionGradient}
              >
                <Text style={styles.conclusionText}>{content.conclusion}</Text>
              </LinearGradient>
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSubmit}
            style={styles.submitButtonWrapper}
          >
            <LinearGradient
              colors={['#a855f7', '#7c3aed']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitButton}
            >
              <Text style={styles.submitButtonText}>שמור והמשך</Text>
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

  introCard: {
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    borderWidth: 2,
    borderColor: 'rgba(168, 85, 247, 0.4)',
    borderRadius: 18,
    padding: 24,
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  introText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: '#e0e7ff',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 26,
  },

  guidelinesSection: {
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
  guidelineCard: {
    backgroundColor: 'rgba(30,41,59,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  guidelineHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  guidelineTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
    color: '#e0e7ff',
    writingDirection: 'rtl',
    flex: 1,
  },
  guidelineExample: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#94a3b8',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 20,
  },

  promptCard: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    borderRadius: 14,
    padding: 16,
  },
  promptText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: '#93c5fd',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 22,
  },

  inputSection: {
    gap: 10,
  },
  inputLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: '#e0e7ff',
    writingDirection: 'rtl',
    textAlign: 'right',
  },
  inputWrapper: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  textInput: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: '#fff',
    padding: 18,
    minHeight: 140,
    textAlignVertical: 'top',
  },
  charCount: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: '#64748b',
    textAlign: 'left',
  },

  conclusionCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  conclusionGradient: {
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.2)',
    backgroundColor: 'rgba(168, 85, 247, 0.06)',
  },
  conclusionText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#cbd5e1',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 22,
  },

  submitButtonWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 12,
  },
  submitButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  submitButtonText: {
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
