import React, { useEffect, useRef, useState } from 'react';
import { 
  Animated, 
  ImageBackground, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

const backgroundImage = require('../assets/calcbg.png');

export default function MotivationScreen({ route, navigation }) {
  const { fullName = '', totalRate = 0, percentage = 0 } = route.params || {};
  
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [showRecoveryDate, setShowRecoveryDate] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const recoveryFadeAnim = useRef(new Animated.Value(0)).current;
  const buttonFadeAnim = useRef(new Animated.Value(0)).current;

  // Calculate recovery date based on totalRate (0-40 range)
  const calculateRecoveryDays = () => {
    // Higher score = more severe = longer recovery
    // 0-13 (low): 30-45 days
    // 14-26 (medium): 46-70 days
    // 27-40 (high): 71-90 days
    if (totalRate <= 13) {
      return Math.floor(30 + Math.random() * 16); // 30-45
    } else if (totalRate <= 26) {
      return Math.floor(46 + Math.random() * 25); // 46-70
    } else {
      return Math.floor(71 + Math.random() * 20); // 71-90
    }
  };

  const getRecoveryDate = () => {
    const days = calculateRecoveryDays();
    const today = new Date();
    const recoveryDate = new Date(today);
    recoveryDate.setDate(today.getDate() + days);
    
    const day = recoveryDate.getDate();
    const month = recoveryDate.getMonth() + 1;
    const year = recoveryDate.getFullYear();
    
    return `${day}/${month}/${year}`;
  };

  useEffect(() => {
    const sentences = [
      `${fullName}, זה הרגע שלך.`,
      'עשית צעד ענק — הסתכלת לעצמך במראה והבנת את האמת.',
      'היום אתה יודע מהם ההרגלים שמחזיקים אותך במקום.',
      'הגיע הזמן לשבור אותם ולהפוך לגבר אמיתי.',
      'השינוי מתחיל עכשיו – איתך, לא מחר, לא יום אחד בעתיד.',
      'פתח את כל הכלים, התכנים והתמיכה שיכולים לעזור לך לצאת מזה באמת –',
      'ובחר להצטרף למסע שלך לעצמך.'
    ];
    
    if (currentSentenceIndex >= sentences.length) {
      // All sentences done, show recovery date message
      setTimeout(() => {
        setShowRecoveryDate(true);
        setDisplayedText(`אתה צפוי להיגמל מפורנו בתאריך ${getRecoveryDate()}`);
        Animated.timing(recoveryFadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }).start();
        
        // Show button after recovery date is displayed
        setTimeout(() => {
          setShowButton(true);
          Animated.timing(buttonFadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }).start();
        }, 2000);
      }, 800);
      return;
    }

    const currentSentence = sentences[currentSentenceIndex];
    const typingSpeed = 80; // milliseconds per character (slower)
    
    let currentIndex = 0;
    setDisplayedText('');

    const typingInterval = setInterval(() => {
      if (currentIndex <= currentSentence.length) {
        setDisplayedText(currentSentence.substring(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(typingInterval);
        // Wait 1.5 seconds before moving to next sentence
        setTimeout(() => {
          // Fade out current sentence
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }).start(() => {
            // Move to next sentence and fade in
            setCurrentSentenceIndex(prev => prev + 1);
            setDisplayedText('');
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true,
            }).start();
          });
        }, 1500);
      }
    }, typingSpeed);

    return () => {
      clearInterval(typingInterval);
    };
  }, [currentSentenceIndex]);

  const handleContinue = () => {
    navigation.navigate('RecoveryPlan', route.params);
  };

  const handleSkip = () => {
    navigation.navigate('RecoveryPlan', route.params);
  };

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.7)', 'rgba(5,7,18,0.85)', 'rgba(5,7,18,0.9)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <TouchableOpacity 
            style={styles.skipButton}
            onPress={handleSkip}
            activeOpacity={0.7}
          >
            <Text style={styles.skipText}>דלג</Text>
            <Ionicons name="arrow-back" size={16} color="#94a3b8" />
          </TouchableOpacity>

          <View style={styles.container}>
            <Animated.View style={[styles.textContainer, { opacity: showRecoveryDate ? recoveryFadeAnim : fadeAnim }]}>
              <Text style={[styles.motivationText, showRecoveryDate && styles.recoveryText]}>
                {displayedText}
                {!showRecoveryDate && <Text style={styles.cursor}>|</Text>}
              </Text>
            </Animated.View>

            {showButton && (
              <Animated.View style={[styles.buttonContainer, { opacity: buttonFadeAnim }]}>
                <TouchableOpacity onPress={handleContinue} activeOpacity={0.8}>
                  <LinearGradient
                    colors={['#10b981', '#059669']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.continueButton}
                  >
                    <Text style={styles.buttonText}>המשך</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            )}
          </View>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { 
    flex: 1 
  },
  overlay: { 
    flex: 1 
  },
  safe: { 
    flex: 1 
  },
  skipButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    zIndex: 10,
  },
  skipText: {
    color: '#94a3b8',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    writingDirection: 'rtl',
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 40,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  motivationText: {
    color: '#ffffff',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 22,
    textAlign: 'center',
    lineHeight: 36,
    letterSpacing: 0.3,
    writingDirection: 'rtl',
  },
  cursor: {
    color: '#10b981',
    fontFamily: 'Inter_700Bold',
    fontSize: 22,
    writingDirection: 'rtl',
  },
  recoveryText: {
    color: '#10b981',
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    writingDirection: 'rtl',
  },
  buttonContainer: {
    width: '100%',
    paddingBottom: 20,
  },
  continueButton: {
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    letterSpacing: 0.5,
    writingDirection: 'rtl',
  },
});
