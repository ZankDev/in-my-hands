import React, { useEffect, useRef, useState } from 'react';
import { 
  Animated, 
  ImageBackground, 
  StyleSheet, 
  Text, 
  View 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

const backgroundImage = require('../assets/calcbg.png');

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const healthFacts = [
  'פורנוגרפיה פוגעת ביכולת של המוח לייצר דופמין באופן טבעי, מה שמוביל לתחושת ריקנות ודיכאון.',
  'צפייה בפורנו משנה את המבנה הנוירולוגי של המוח באופן דומה להתמכרויות אחרות.',
  'פורנוגרפיה פוגעת ביכולת ליצור קשרים רגשיים אותנטיים ואינטימיות אמיתית.',
  'גברים שצופים בפורנו בתדירות גבוהה חווים קשיים בתפקוד המיני ובריאות הזוגיות.',
  'פורנו יוצר ציפיות לא ריאליסטיות מיחסים מיניים ומשפיע על הדימוי העצמי.',
  'התמכרות לפורנו קשורה לרמות גבוהות יותר של חרדה, דיכאון ובידוד חברתי.',
];

export default function SummaryScreen({ route, navigation }) {
  const { answers = [], totalRate = 0, fullName = '', age = '' } = route.params || {};
  
  const maxScore = 40;
  const percentage = Math.round((totalRate / maxScore) * 100);
  
  const [currentFactIndex, setCurrentFactIndex] = useState(0);
  const [displayPercentage, setDisplayPercentage] = useState(0);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  
  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  useEffect(() => {
    // Animate progress circle to 100%
    Animated.timing(progressAnim, {
      toValue: 100,
      duration: 2000,
      useNativeDriver: true,
    }).start();

    // Animate counting numbers to 100%
    const duration = 2000;
    const steps = 50;
    const stepDuration = duration / steps;
    let currentStep = 0;

    const countInterval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      setDisplayPercentage(Math.round(100 * progress));
      
      if (currentStep >= steps) {
        clearInterval(countInterval);
      }
    }, stepDuration);

    // Rotate through health facts
    const factInterval = setInterval(() => {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      setCurrentFactIndex((prev) => (prev + 1) % healthFacts.length);
    }, 3000);

    // Navigate to Graph screen after 2.5 seconds
    const navigateTimeout = setTimeout(() => {
      navigation.navigate('Graph', {
        answers,
        totalRate,
        percentage,
        fullName,
        age,
      });
    }, 2500);

    return () => {
      clearInterval(countInterval);
      clearInterval(factInterval);
      clearTimeout(navigateTimeout);
    };
  }, [navigation]);

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.6)', 'rgba(5,7,18,0.75)', 'rgba(5,7,18,0.85)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <View style={styles.content}>
            <View style={styles.circleContainer}>
              <Svg width={300} height={300} style={styles.svg}>
                {/* Background circle */}
                <Circle
                  cx={150}
                  cy={150}
                  r={120}
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth={14}
                  fill="none"
                />
                {/* Progress circle */}
                <AnimatedCircle
                  cx={150}
                  cy={150}
                  r={120}
                  stroke="#22c55e"
                  strokeWidth={14}
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  rotation="-90"
                  origin="150, 150"
                />
              </Svg>
              <View style={styles.percentageContainer}>
                <Text style={styles.percentage}>{displayPercentage}%</Text>
              </View>
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.processingText}>אנחנו מעבדים את התוצאות</Text>
              <Animated.View style={[styles.factContainer, { opacity: fadeAnim }]}>
                <Text style={styles.factText}>{healthFacts[currentFactIndex]}</Text>
              </Animated.View>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1 },
  safe: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 40,
  },
  circleContainer: {
    position: 'relative',
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  svg: {
    position: 'absolute',
  },
  percentageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentage: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 72,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  textContainer: {
    paddingHorizontal: 20,
    maxWidth: 400,
    gap: 16,
    alignItems: 'center',
  },
  processingText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  factContainer: {
    paddingHorizontal: 10,
  },
  factText: {
    color: '#cbd5e1',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    writingDirection: 'rtl',
  },
});
