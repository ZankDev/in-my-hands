import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

import surveyData from '../assets/q.json';

const backgroundImage = require('../assets/qscreen.png');

export default function SurveyScreen({ navigation }) {
  const questions = useMemo(() => surveyData?.questions ?? [], []);
  const total = questions.length;

  // Redirect if survey already completed
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { flushPendingSubmissions, getServerSurveyCompleted } = require('../lib/sync');
        // try to flush any pending submissions first
        try {
          await flushPendingSubmissions();
        } catch (e) {}

        const { isSurveyCompleted } = require('../lib/persistence');
        const localDone = await isSurveyCompleted();
        if (!mounted) return;

        // If local already done, prefer that. Otherwise check server-side (for authenticated users)
        if (localDone) {
          const { isPaid } = require('../lib/subscription');
          if (isPaid()) {
            navigation.replace('RoadMap', { isPaid: true });
          } else {
            navigation.replace('Payment');
          }
          return;
        }

        // Not locally done; check server for authenticated user
        try {
          const serverDone = await getServerSurveyCompleted();
          if (serverDone) {
            const { setSurveyCompleted } = require('../lib/persistence');
            await setSurveyCompleted(true);
            const { isPaid } = require('../lib/subscription');
            if (isPaid()) {
              navigation.replace('RoadMap', { isPaid: true });
            } else {
              navigation.replace('Payment');
            }
            return;
          }
        } catch (e) {
          // ignore server check errors
        }
      } catch (e) {
        // ignore
      }
    })();
    return () => {
      mounted = false;
    };
  }, [navigation]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [busy, setBusy] = useState(false);
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');

  const progressAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(1)).current;

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentQuestion?.id === 'q11';

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (currentIndex + 1) / total,
      duration: 500,
      useNativeDriver: false,
    }).start();

    cardAnim.setValue(0);
    Animated.spring(cardAnim, {
      toValue: 1,
      friction: 6,
      useNativeDriver: true,
    }).start();
  }, [currentIndex, total, progressAnim, cardAnim]);

  const handleSelect = (answer) => {
    if (busy) return;
    if (!currentQuestion) return;

    setBusy(true);
    const entry = { id: currentQuestion.id, rate: answer.rate, text: answer.text };
    const updated = [...answers];
    updated[currentIndex] = entry;

    Animated.timing(cardAnim, {
      toValue: 0,
      duration: 140,
      useNativeDriver: true,
    }).start(() => {
      if (currentIndex === total - 1) {
        navigation.navigate('Summary', {
          answers: updated,
          totalRate: updated.reduce((sum, a) => sum + (a?.rate || 0), 0),
        });
        setBusy(false);
        return;
      }

      setAnswers(updated);
      setCurrentIndex((idx) => idx + 1);
      setBusy(false);
    });
  };

  const handleFinalSubmit = () => {
    if (busy || !fullName.trim() || !age.trim()) return;

    setBusy(true);
    const entry = { id: currentQuestion.id, fullName: fullName.trim(), age: age.trim() };
    const updated = [...answers];
    updated[currentIndex] = entry;

    Animated.timing(cardAnim, {
      toValue: 0,
      duration: 140,
      useNativeDriver: true,
    }).start(() => {
      navigation.navigate('Summary', {
        answers: updated,
        totalRate: updated.reduce((sum, a) => sum + (a?.rate || 0), 0),
        fullName: fullName.trim(),
        age: age.trim(),
      });
      setBusy(false);
    });
  };

  if (!currentQuestion) {
    return null;
  }

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.55)', 'rgba(5,7,18,0.65)', 'rgba(5,7,18,0.75)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['5%', '100%'],
                    }),
                  },
                ]}
              >
                <LinearGradient
                  colors={['#ef4444', '#f59e0b', '#22c55e']}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  locations={[0, 0.2, 1]}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </View>
            <Text style={styles.counter}>
              {currentIndex + 1} / {total}
            </Text>
          </View>

          <Animated.View
            style={[
              styles.card,
              {
                opacity: cardAnim,
                transform: [
                  {
                    translateY: cardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [16, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.questionTitle}>שאלה #{currentIndex + 1}</Text>
            <Text style={styles.questionText}>{currentQuestion.question}</Text>

            {isLastQuestion ? (
              <View style={styles.inputsContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="שם מלא"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={fullName}
                  onChangeText={setFullName}
                  textAlign="right"
                />
                <TextInput
                  style={styles.input}
                  placeholder="גיל"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={age}
                  onChangeText={setAge}
                  keyboardType="numeric"
                  textAlign="right"
                />
                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    (!fullName.trim() || !age.trim()) && styles.submitButtonDisabled,
                  ]}
                  activeOpacity={0.9}
                  onPress={handleFinalSubmit}
                  disabled={!fullName.trim() || !age.trim()}
                >
                  <Ionicons name="chevron-back" size={18} color="#0b1021" />
                  <Text style={styles.submitButtonText}>סיים שאלון</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.answers}>
                {currentQuestion.answers.map((answer) => (
                  <TouchableOpacity
                    key={answer.text}
                    style={styles.answer}
                    activeOpacity={0.9}
                    onPress={() => handleSelect(answer)}
                  >
                    <View style={styles.answerTextWrap}>
                      <Text style={styles.answerText}>{answer.text}</Text>
                    </View>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{answer.rate}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </Animated.View>

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.navButton}
              activeOpacity={0.8}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="chevron-back" size={18} color="#e5e7eb" />
              <Text style={styles.navButtonText}>חזור</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1 },
  safe: { flex: 1, paddingTop: 0, paddingBottom: 20, justifyContent: 'space-between' },
  progressWrap: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 8,
    alignItems: 'flex-start',
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    overflow: 'hidden',
    transformOrigin: 'left',
    alignSelf: 'flex-start',
  },
  counter: {
    color: '#e5e7eb',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },
  card: {
    flex: 1,
    paddingHorizontal: 18,
    justifyContent: 'flex-start',
    paddingTop: 20,
  },
  questionTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 12,
    writingDirection: 'rtl',
  },
  questionText: {
    color: '#e5e7eb',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 17,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    writingDirection: 'rtl',
  },
  answers: { gap: 16, marginTop: 8 },
  answer: {
    backgroundColor: 'transparent',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  answerTextWrap: { flex: 1, alignItems: 'flex-start', paddingLeft: 10 },
  answerText: {
    color: '#f8fafc',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    textAlign: 'left',
    writingDirection: 'rtl',
  },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38bdf8',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
  },
  badgeText: {
    color: '#0b1021',
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
  },
  footer: { alignItems: 'flex-start', paddingHorizontal: 18 },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  navButtonText: {
    color: '#e5e7eb',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },
  inputsContainer: {
    gap: 12,
    marginTop: 4,
  },
  input: {
    backgroundColor: 'rgba(15,23,42,0.7)',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    color: '#f8fafc',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  submitButton: {
    backgroundColor: '#38bdf8',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    shadowColor: '#38bdf8',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#0b1021',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    writingDirection: 'rtl',
  },
});
