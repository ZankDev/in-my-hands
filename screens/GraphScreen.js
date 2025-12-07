import React, { useEffect, useRef } from 'react';
import {
  Animated,
  ImageBackground,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

const backgroundImage = require('../assets/calcbg.png');

export default function GraphScreen({ route, navigation }) {
  const { answers = [], totalRate = 0, percentage = 0, fullName = '', age = '' } = route.params || {};

  // Calculate addiction percentage (inverted - higher score = higher addiction)
  const maxScore = 40;
  const addictionPercentage = Math.round((totalRate / maxScore) * 100);
  
  // Map addiction percentage to red bar range (55-80%)
  const redBarPercentage = 55 + (addictionPercentage / 100) * 25;
  
  // Green bar is always 40%
  const greenBarPercentage = 40;

  const redBarHeight = useRef(new Animated.Value(0)).current;
  const greenBarHeight = useRef(new Animated.Value(0)).current;
  const redTextOpacity = useRef(new Animated.Value(0)).current;
  const greenTextOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const summaryOpacity = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Title fade in
    Animated.timing(titleOpacity, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    // Animate bars with stagger effect
    setTimeout(() => {
      // Green bar animation
      Animated.parallel([
        Animated.spring(greenBarHeight, {
          toValue: greenBarPercentage,
          tension: 50,
          friction: 7,
          useNativeDriver: false,
        }),
        Animated.timing(greenTextOpacity, {
          toValue: 1,
          duration: 800,
          delay: 600,
          useNativeDriver: true,
        }),
      ]).start();

      // Red bar animation (delayed)
      setTimeout(() => {
        Animated.parallel([
          Animated.spring(redBarHeight, {
            toValue: redBarPercentage,
            tension: 45,
            friction: 7,
            useNativeDriver: false,
          }),
          Animated.timing(redTextOpacity, {
            toValue: 1,
            duration: 800,
            delay: 600,
            useNativeDriver: true,
          }),
        ]).start();
      }, 300);
    }, 400);

    // Summary text
    setTimeout(() => {
      Animated.timing(summaryOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }, 2000);

    // Button animation
    setTimeout(() => {
      Animated.spring(buttonScale, {
        toValue: 1,
        tension: 60,
        friction: 7,
        useNativeDriver: true,
      }).start();
    }, 2400);
  }, []);

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.6)', 'rgba(5,7,18,0.75)', 'rgba(5,7,18,0.85)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <View style={styles.content}>
            <Animated.Text style={[styles.title, { opacity: titleOpacity }]}>
              הניתוח הסתיים
            </Animated.Text>

            <View style={styles.chartContainer}>
              <View style={styles.barsWrapper}>
                {/* Green Bar - Recommended */}
                <View style={styles.barContainer}>
                  <Animated.View
                    style={[
                      styles.bar,
                      {
                        height: greenBarHeight.interpolate({
                          inputRange: [0, 100],
                          outputRange: ['0%', '100%'],
                        }),
                      },
                    ]}
                  >
                    <LinearGradient
                      colors={['#10b981', '#22c55e', '#34d399']}
                      style={StyleSheet.absoluteFill}
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                    />
                    <Animated.View style={[styles.percentageBadge, { opacity: greenTextOpacity }]}>
                      <Text style={styles.percentageText}>{Math.round(greenBarPercentage)}%</Text>
                    </Animated.View>
                  </Animated.View>
                  <Text style={styles.barLabel}>הציון המומצע</Text>
                </View>

                {/* Red Bar - Current */}
                <View style={styles.barContainer}>
                  <Animated.View
                    style={[
                      styles.bar,
                      {
                        height: redBarHeight.interpolate({
                          inputRange: [0, 100],
                          outputRange: ['0%', '100%'],
                        }),
                      },
                    ]}
                  >
                    <LinearGradient
                      colors={['#dc2626', '#ef4444', '#f87171']}
                      style={StyleSheet.absoluteFill}
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                    />
                    <Animated.View style={[styles.percentageBadge, { opacity: redTextOpacity }]}>
                      <Text style={styles.percentageText}>{Math.round(redBarPercentage)}%</Text>
                    </Animated.View>
                  </Animated.View>
                  <Text style={styles.barLabel}>הציון שלך</Text>
                </View>
              </View>
            </View>

            <Animated.Text style={[styles.summary, { opacity: summaryOpacity }]}>
              התלות שלך בפורנו היא {Math.round(redBarPercentage)}% מעל האידאל האנושי המומלץ
            </Animated.Text>

            <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
              <TouchableOpacity
                style={styles.button}
                activeOpacity={0.9}
                onPress={() => navigation.navigate('Cons', { answers, totalRate, percentage, fullName, age })}
              >
                <Text style={styles.buttonText}>בדיקת תופעות לוואי</Text>
              </TouchableOpacity>
            </Animated.View>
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
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  title: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    textAlign: 'center',
    marginTop: 20,
    writingDirection: 'rtl',
  },
  chartContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  barsWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 50,
    height: 450,
    width: '100%',
  },
  barContainer: {
    alignItems: 'center',
    gap: 20,
    flex: 1,
    maxWidth: 90,
  },
  bar: {
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 20,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 25,
    shadowOffset: { width: 0, height: 12 },
    elevation: 15,
  },
  percentageBadge: {
    backgroundColor: 'transparent',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  percentageText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  barLabel: {
    color: '#f0f0f0',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  summary: {
    color: '#f0f0f0',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 16,
    marginBottom: 8,
    writingDirection: 'rtl',
  },
  button: {
    backgroundColor: '#3b82f6',
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 32,
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    writingDirection: 'rtl',
  },
});
