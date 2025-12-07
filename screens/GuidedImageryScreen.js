import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function GuidedImageryScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { lesson } = route.params || {};
  
  const [phase, setPhase] = useState('intro'); // intro, instructions, ready-check, playing, completed
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const typingIntervalRef = useRef(null);
  const speechRef = useRef(null);

  if (!lesson || !lesson.content || !lesson.content.scenarios) {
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
  const currentScenario = content.scenarios[currentScenarioIndex];
  const isLastScenario = currentScenarioIndex === content.scenarios.length - 1;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
    };
  }, []);

  // Fade in animation when phase changes
  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, [phase]);

  // Start pulse animation when playing
  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isPlaying]);

  const typeText = (text, onComplete) => {
    setDisplayedText('');
    let index = 0;
    
    typingIntervalRef.current = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.substring(0, index + 1));
        index++;
      } else {
        clearInterval(typingIntervalRef.current);
        if (onComplete) onComplete();
      }
    }, 35); // 35ms per character for smooth typing
  };

  const handleIntroComplete = () => {
    setPhase('instructions');
  };

  const handleInstructionsComplete = () => {
    setPhase('ready-check');
  };

  const handleReadyYes = () => {
    setPhase('playing');
    handlePlayScenario();
  };

  const handleReadyNo = () => {
    navigation.goBack();
  };

  const handlePlayScenario = async () => {
    setIsLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsLoading(false);
    setIsPlaying(true);

    // Start typing animation
    typeText(currentScenario.text, () => {
      setIsPlaying(false);
      if (isLastScenario) {
        setPhase('completed');
      }
    });
  };

  const handlePlayAgain = () => {
    setCurrentScenarioIndex(0);
    setPhase('playing');
    handlePlayScenario();
  };

  const handleNextScenario = () => {
    if (!isLastScenario) {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
      setCurrentScenarioIndex(currentScenarioIndex + 1);
      setIsPlaying(false);
      setDisplayedText('');
      handlePlayScenario();
    }
  };

  const handleComplete = async () => {
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
    }
    try {
      const { saveLessonProgress } = require('../lib/persistence');
      await saveLessonProgress(lesson.stageId, lesson.id, true);
    } catch (e) {
      console.error('Failed to save imagery progress:', e);
    }
    navigation.goBack();
  };

  // Intro Screen
  if (phase === 'intro') {
    return (
      <LinearGradient colors={['#1e1b4b', '#312e81', '#4c1d95']} style={styles.fullScreenContainer}>
        <SafeAreaView style={styles.safe}>
          <Animated.View style={[styles.fullScreenContent, { opacity: fadeAnim }]}>
            <View style={styles.iconCircle}>
              <Ionicons name="sparkles" size={48} color="#fff" />
            </View>
            
            <Text style={styles.fullScreenTitle}>{lesson.title}</Text>
            
            <ScrollView 
              style={styles.fullScreenScroll}
              contentContainerStyle={styles.fullScreenScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.fullScreenText}>{content.intro}</Text>
            </ScrollView>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleIntroComplete}
              style={styles.continueButtonWrapper}
            >
              <LinearGradient
                colors={['#a855f7', '#7c3aed']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.continueButton}
              >
                <Text style={styles.continueButtonText}>המשך</Text>
                <Ionicons name="arrow-back" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Instructions Screen
  if (phase === 'instructions') {
    return (
      <LinearGradient colors={['#0c4a6e', '#075985', '#0369a1']} style={styles.fullScreenContainer}>
        <SafeAreaView style={styles.safe}>
          <Animated.View style={[styles.fullScreenContent, { opacity: fadeAnim }]}>
            <View style={styles.iconCircle}>
              <Ionicons name="headset" size={48} color="#fff" />
            </View>
            
            <Text style={styles.fullScreenTitle}>הוראות</Text>
            
            <ScrollView 
              style={styles.fullScreenScroll}
              contentContainerStyle={styles.fullScreenScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.fullScreenText}>{content.instructions}</Text>
            </ScrollView>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleInstructionsComplete}
              style={styles.continueButtonWrapper}
            >
              <LinearGradient
                colors={['#3b82f6', '#2563eb']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.continueButton}
              >
                <Text style={styles.continueButtonText}>הבנתי</Text>
                <Ionicons name="checkmark" size={22} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Ready Check Screen
  if (phase === 'ready-check') {
    return (
      <LinearGradient colors={['#134e4a', '#115e59', '#0f766e']} style={styles.fullScreenContainer}>
        <SafeAreaView style={styles.safe}>
          <Animated.View style={[styles.fullScreenContent, { opacity: fadeAnim }]}>
            <View style={styles.iconCircle}>
              <Ionicons name="shield-checkmark" size={48} color="#fff" />
            </View>
            
            <Text style={styles.fullScreenTitle}>האם אתה מוכן?</Text>
            
            <View style={styles.readyCheckContent}>
              <Text style={styles.readyCheckText}>
                וודא שאתה נמצא במקום שקט וסגור{'\n'}
                שבו תוכל להקשיב בנוחות{'\n'}
                ללא הפרעות
              </Text>
            </View>

            <View style={styles.readyButtonsContainer}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleReadyYes}
                style={styles.readyYesButtonWrapper}
              >
                <LinearGradient
                  colors={['#22c55e', '#16a34a']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.readyButton}
                >
                  <Ionicons name="checkmark-circle" size={28} color="#fff" />
                  <Text style={styles.readyButtonText}>כן, אני מוכן</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleReadyNo}
                style={styles.readyNoButtonWrapper}
              >
                <View style={styles.readyNoButton}>
                  <Ionicons name="close-circle-outline" size={24} color="#94a3b8" />
                  <Text style={styles.readyNoButtonText}>עוד לא, אחזור מאוחר יותר</Text>
                </View>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Playing Screen
  if (phase === 'playing') {
    return (
      <LinearGradient colors={['#1e1b4b', '#312e81', '#4c1d95']} style={styles.fullScreenContainer}>
        <SafeAreaView style={styles.safe}>
          <Animated.View style={[styles.playingScreenContent, { opacity: fadeAnim }]}>
            {isLoading && (
              <View style={styles.loadingFullScreen}>
                <Animated.View style={[styles.loadingOrb, { transform: [{ scale: pulseAnim }] }]}>
                  <Ionicons name="sparkles" size={40} color="#fff" />
                </Animated.View>
                <Text style={styles.loadingFullScreenText}>מכין את הדמיון המודרך...</Text>
              </View>
            )}

            {!isLoading && (
              <>
                <View style={styles.playingHeader}>
                  <Text style={styles.playingScenarioNumber}>
                    תרחיש {currentScenarioIndex + 1} מתוך {content.scenarios.length}
                  </Text>
                  <Text style={styles.playingTitle}>{currentScenario.title}</Text>
                </View>

                <ScrollView 
                  style={styles.playingTextScroll}
                  contentContainerStyle={styles.playingTextScrollContent}
                  showsVerticalScrollIndicator={false}
                >
                  <Text style={styles.playingText}>
                    {displayedText}
                    {isPlaying && displayedText.length < currentScenario.text.length && (
                      <Text style={styles.typingCursor}>▊</Text>
                    )}
                  </Text>
                </ScrollView>

                <View style={styles.playingFooter}>
                  {isPlaying && (
                    <Animated.View style={[styles.playingIndicatorLarge, { transform: [{ scale: pulseAnim }] }]}>
                      <View style={styles.pulseLarge} />
                      <View style={[styles.pulseLarge, styles.pulseLarge2]} />
                      <Ionicons name="volume-high" size={36} color="#fff" style={styles.volumeIconLarge} />
                    </Animated.View>
                  )}
                  
                  {!isPlaying && !isLastScenario && (
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={handleNextScenario}
                      style={styles.nextScenarioButtonWrapper}
                    >
                      <LinearGradient
                        colors={['#3b82f6', '#2563eb']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.nextScenarioButton}
                      >
                        <Text style={styles.nextScenarioButtonText}>תרחיש הבא</Text>
                        <Ionicons name="arrow-back" size={20} color="#fff" />
                      </LinearGradient>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            )}
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Completed Screen
  if (phase === 'completed') {
    return (
      <LinearGradient colors={['#064e3b', '#065f46', '#047857']} style={styles.fullScreenContainer}>
        <SafeAreaView style={styles.safe}>
          <Animated.View style={[styles.fullScreenContent, { opacity: fadeAnim }]}>
            <View style={styles.iconCircleLarge}>
              <Ionicons name="checkmark-circle" size={64} color="#fff" />
            </View>
            
            <Text style={styles.fullScreenTitle}>כל הכבוד!</Text>
            
            <View style={styles.completedContent}>
              <Text style={styles.completedText}>
                {content.conclusion || 'השלמת בהצלחה את התרגיל'}
              </Text>
            </View>

            <View style={styles.completedButtonsContainer}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handlePlayAgain}
                style={styles.playAgainButtonWrapper}
              >
                <LinearGradient
                  colors={['#a855f7', '#7c3aed']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.playAgainButton}
                >
                  <Ionicons name="refresh" size={24} color="#fff" />
                  <Text style={styles.playAgainButtonText}>נגן שנית</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleComplete}
                style={styles.finishButtonWrapper}
              >
                <LinearGradient
                  colors={['#22c55e', '#16a34a']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.finishButton}
                >
                  <Text style={styles.finishButtonText}>סיים שיעור</Text>
                  <Ionicons name="checkmark-done" size={24} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  fullScreenContainer: { flex: 1 },
  safe: { flex: 1 },
  
  // Full Screen Layouts
  fullScreenContent: {
    flex: 1,
    paddingHorizontal: 32,
    paddingVertical: 40,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  iconCircleLarge: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  fullScreenTitle: {
    fontFamily: 'Inter_900Black',
    fontSize: 36,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 32,
    letterSpacing: -1,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  fullScreenScroll: {
    flex: 1,
    width: '100%',
  },
  fullScreenScrollContent: {
    paddingVertical: 20,
  },
  fullScreenText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 20,
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    lineHeight: 36,
    writingDirection: 'rtl',
  },
  
  // Continue Button
  continueButtonWrapper: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  continueButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 12,
  },
  continueButtonText: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 20,
    color: '#fff',
    letterSpacing: -0.5,
  },

  // Ready Check
  readyCheckContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  readyCheckText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 22,
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    lineHeight: 38,
    writingDirection: 'rtl',
  },
  readyButtonsContainer: {
    width: '100%',
    gap: 16,
  },
  readyYesButtonWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#22c55e',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  readyButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 12,
  },
  readyButtonText: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 20,
    color: '#fff',
    letterSpacing: -0.5,
  },
  readyNoButtonWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  readyNoButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  readyNoButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: '#cbd5e1',
  },

  // Playing Screen
  playingScreenContent: {
    flex: 1,
    paddingHorizontal: 28,
    paddingVertical: 32,
  },
  loadingFullScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  loadingOrb: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(168, 85, 247, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.7,
    shadowRadius: 24,
    elevation: 15,
  },
  loadingFullScreenText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 0.3,
  },
  playingHeader: {
    alignItems: 'center',
    marginBottom: 32,
    gap: 12,
  },
  playingScenarioNumber: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 0.5,
  },
  playingTitle: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 28,
    color: '#fff',
    textAlign: 'center',
    letterSpacing: -0.5,
    writingDirection: 'rtl',
  },
  playingTextScroll: {
    flex: 1,
  },
  playingTextScrollContent: {
    paddingVertical: 20,
  },
  playingText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 22,
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    lineHeight: 40,
    writingDirection: 'rtl',
  },
  typingCursor: {
    fontFamily: 'Inter_400Regular',
    fontSize: 22,
    color: '#a855f7',
  },
  playingFooter: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  playingIndicatorLarge: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseLarge: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(168, 85, 247, 0.6)',
  },
  pulseLarge2: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(168, 85, 247, 0.3)',
  },
  volumeIconLarge: {
    position: 'absolute',
  },
  nextScenarioButtonWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    paddingHorizontal: 40,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  nextScenarioButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    gap: 10,
  },
  nextScenarioButtonText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    color: '#fff',
    letterSpacing: -0.3,
  },

  // Completed Screen
  completedContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  completedText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 20,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 34,
    writingDirection: 'rtl',
  },
  completedButtonsContainer: {
    width: '100%',
    gap: 16,
  },
  playAgainButtonWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  playAgainButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 12,
  },
  playAgainButtonText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    color: '#fff',
    letterSpacing: -0.3,
  },
  finishButtonWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#22c55e',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 18,
    elevation: 10,
  },
  finishButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 12,
  },
  finishButtonText: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 20,
    color: '#fff',
    letterSpacing: -0.5,
  },

  // Error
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
