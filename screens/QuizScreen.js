import React, { useState } from 'react';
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

export default function QuizScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { lesson } = route.params || {};
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  if (!lesson || !lesson.questions) {
    return (
      <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>לא נמצאו שאלות</Text>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.errorButton}>
              <Text style={styles.errorButtonText}>חזור</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const questions = lesson.questions;
  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const correctAnswersCount = Object.keys(selectedAnswers).filter(
    (qId) => selectedAnswers[qId] === questions.find(q => q.id === parseInt(qId))?.correctAnswer
  ).length;

  const handleAnswerSelect = (answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion.id]: answerIndex,
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setShowResults(true);
      saveProgress();
    }
  };

  const saveProgress = async () => {
    try {
      const { saveLessonProgress } = require('../lib/persistence');
      await saveLessonProgress(lesson.stageId, lesson.id, true);
    } catch (e) {
      console.error('Failed to save quiz progress:', e);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
  };

  if (showResults) {
    const percentage = Math.round((correctAnswersCount / totalQuestions) * 100);
    const isPerfect = percentage === 100;
    const isGood = percentage >= 70;

    return (
      <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
        <SafeAreaView style={styles.safe}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-forward" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>תוצאות</Text>
            <View style={styles.headerSpacer} />
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Results Card */}
            <View style={styles.resultsCard}>
              <LinearGradient
                colors={isPerfect ? ['rgba(34, 197, 94, 0.2)', 'rgba(16, 185, 129, 0.1)'] : 
                        isGood ? ['rgba(59, 130, 246, 0.2)', 'rgba(37, 99, 235, 0.1)'] :
                        ['rgba(239, 68, 68, 0.2)', 'rgba(220, 38, 38, 0.1)']}
                style={styles.resultsGradient}
              >
                <View style={styles.resultsIcon}>
                  <Ionicons 
                    name={isPerfect ? 'trophy' : isGood ? 'checkmark-circle' : 'alert-circle'} 
                    size={64} 
                    color={isPerfect ? '#22c55e' : isGood ? '#3b82f6' : '#ef4444'} 
                  />
                </View>
                <Text style={styles.resultsTitle}>
                  {isPerfect ? '🎉 מושלם!' : isGood ? '👏 כל הכבוד!' : '💪 כמעט!'}
                </Text>
                <Text style={styles.resultsScore}>
                  {correctAnswersCount}/{totalQuestions}
                </Text>
                <Text style={styles.resultsPercentage}>
                  {percentage}% נכונות
                </Text>
                <Text style={styles.resultsMessage}>
                  {isPerfect ? 'ענית נכון על כל השאלות! אתה באמת שובר מיתוסים.' :
                   isGood ? 'תוצאה מצוינת! אתה מבין היטב את החומר.' :
                   'נסה שוב, כדאי לחזור על החומר.'}
                </Text>
              </LinearGradient>
            </View>

            {/* Conclusion */}
            {lesson.content?.conclusion && (
              <View style={styles.conclusionCard}>
                <Text style={styles.conclusionText}>{lesson.content.conclusion}</Text>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleRestart}
                style={styles.secondaryButtonWrapper}
              >
                <View style={styles.secondaryButton}>
                  <Ionicons name="refresh" size={20} color="#a855f7" />
                  <Text style={styles.secondaryButtonText}>נסה שוב</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => navigation.goBack()}
                style={styles.primaryButtonWrapper}
              >
                <LinearGradient
                  colors={['#a855f7', '#7c3aed']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>המשך</Text>
                  <Ionicons name="arrow-back" size={20} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const selectedAnswer = selectedAnswers[currentQuestion.id];
  const isAnswered = selectedAnswer !== undefined;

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

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            שאלה {currentQuestionIndex + 1} מתוך {totalQuestions}
          </Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
            <View style={styles.questionCard}>
              <Text style={styles.questionNumber}>שאלה {currentQuestionIndex + 1}</Text>
              <Text style={[styles.questionText, { writingDirection: 'rtl', textAlign: 'right' }]}>
                {currentQuestion.question}
              </Text>
            </View>

            {/* Options */}
            <View style={styles.optionsContainer}>
              {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswer === index;
              const isCorrect = currentQuestion.correctAnswer === index;
              
              return (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.85}
                  onPress={() => handleAnswerSelect(index)}
                  style={styles.optionWrapper}
                >
                  <LinearGradient
                    colors={
                      isSelected 
                        ? ['rgba(168, 85, 247, 0.3)', 'rgba(124, 58, 237, 0.2)']
                        : ['rgba(30,41,59,0.6)', 'rgba(15,23,42,0.6)']
                    }
                    style={[
                      styles.optionCard,
                      isSelected && styles.optionCardSelected,
                    ]}
                  >
                    <View style={[
                      styles.optionCheckbox,
                      isSelected && styles.optionCheckboxSelected,
                    ]}>
                      {isSelected && (
                        <Ionicons name="checkmark" size={18} color="#fff" />
                      )}
                    </View>
                    <Text style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                      { writingDirection: 'rtl', textAlign: 'right' }
                    ]}>
                      {option}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Navigation Buttons */}
          <View style={styles.navigationContainer}>
            {currentQuestionIndex > 0 && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handlePrevious}
                style={styles.navButtonWrapper}
              >
                <View style={styles.navButton}>
                  <Ionicons name="arrow-forward" size={20} color="#94a3b8" />
                  <Text style={styles.navButtonText}>הקודם</Text>
                </View>
              </TouchableOpacity>
            )}

            <View style={{ flex: 1 }} />

            {isAnswered && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleNext}
                style={styles.nextButtonWrapper}
              >
                <LinearGradient
                  colors={['#a855f7', '#7c3aed']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.nextButton}
                >
                  <Text style={styles.nextButtonText}>
                    {currentQuestionIndex === totalQuestions - 1 ? 'סיים' : 'הבא'}
                  </Text>
                  <Ionicons name="arrow-back" size={20} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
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

  progressContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#a855f7',
    borderRadius: 4,
  },
  progressText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: '#94a3b8',
    writingDirection: 'rtl',
    textAlign: 'right',
  },

  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 20,
  },

  questionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    padding: 24,
    gap: 12,
  },
  questionNumber: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: '#c084fc',
    writingDirection: 'rtl',
  },
  questionText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 19,
    color: '#fff',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 30,
  },

  optionsContainer: {
    gap: 12,
  },
  optionWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  optionCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  optionCardSelected: {
    borderColor: 'rgba(168, 85, 247, 0.4)',
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
  },
  optionCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCheckboxSelected: {
    backgroundColor: '#a855f7',
    borderColor: '#a855f7',
  },
  optionText: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#cbd5e1',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 22,
  },
  optionTextSelected: {
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
  },

  navigationContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
  },
  navButtonWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  navButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  navButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: '#94a3b8',
  },
  nextButtonWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    flex: 1,
  },
  nextButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  nextButtonText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
    color: '#fff',
  },

  // Results styles
  resultsCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  resultsGradient: {
    padding: 40,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
    gap: 16,
  },
  resultsIcon: {
    marginBottom: 12,
  },
  resultsTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    color: '#fff',
    writingDirection: 'rtl',
  },
  resultsScore: {
    fontFamily: 'Inter_700Bold',
    fontSize: 56,
    color: '#fff',
  },
  resultsPercentage: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 22,
    color: '#a5b4fc',
  },
  resultsMessage: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: '#cbd5e1',
    writingDirection: 'rtl',
    textAlign: 'center',
    lineHeight: 24,
    marginTop: 12,
    paddingHorizontal: 20,
  },

  conclusionCard: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
    borderRadius: 16,
    padding: 20,
  },
  conclusionText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#cbd5e1',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 22,
  },

  actionsContainer: {
    gap: 12,
    marginTop: 12,
  },
  secondaryButtonWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  secondaryButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
  },
  secondaryButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: '#a855f7',
  },
  primaryButtonWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  primaryButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  primaryButtonText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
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
