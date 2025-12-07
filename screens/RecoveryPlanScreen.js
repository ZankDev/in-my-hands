import React, { useEffect, useRef, useState } from 'react';
import { 
  Animated,
  I18nManager,
  ImageBackground,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';

// Force RTL
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const backgroundImage = require('../assets/calcbg.png');

export default function RecoveryPlanScreen({ route, navigation }) {
  const { fullName = '', totalRate = 0 } = route.params || {};
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const featureAnims = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  const calculateRecoveryDays = () => {
    if (totalRate <= 13) {
      return Math.floor(30 + Math.random() * 16);
    } else if (totalRate <= 26) {
      return Math.floor(46 + Math.random() * 25);
    } else {
      return Math.floor(71 + Math.random() * 20);
    }
  };

  const getRecoveryDate = () => {
    const days = calculateRecoveryDays();
    const today = new Date();
    const recoveryDate = new Date(today);
    recoveryDate.setDate(today.getDate() + days);
    
    const months = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
    const day = recoveryDate.getDate();
    const month = months[recoveryDate.getMonth()];
    const year = recoveryDate.getFullYear();
    
    return `${month} ${day}, ${year}`;
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Animate features one by one
      Animated.stagger(150, 
        featureAnims.map(anim => 
          Animated.spring(anim, {
            toValue: 1,
            tension: 80,
            friction: 7,
            useNativeDriver: true,
          })
        )
      ).start();
    });
  }, []);

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(20,80,140,0.85)', 'rgba(30,100,180,0.8)', 'rgba(50,120,200,0.75)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <Animated.View 
            style={[
              styles.container, 
              { 
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={styles.content}>
              <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Text style={styles.mainTitle}>{fullName}, יצרנו לך תכנית מותאמת אישית.</Text>
                
                <Text style={styles.subtitle}>אתה תיגמל מפורנו עד:</Text>
                
                <View style={styles.dateBox}>
                  <Text style={styles.date}>{getRecoveryDate()}</Text>
                </View>

                <View style={styles.discountCard}>
                  <Text style={styles.discountTitle}>הנחה מיוחדת</Text>
                  <Text style={styles.discountSubtitle}>קבל 80% הנחה על המסלול המלא</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('Payment', route.params)}
                    style={styles.claimButton}
                  >
                    <Text style={styles.claimText}>קבל הנחה</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.featuresContainer}>
                  {['מעקב יומי ותמיכה מלאה', 'תכנית מותאמת אישית', 'כלים מקצועיים לגמילה'].map((text, index) => (
                    <Animated.View
                      key={index}
                      style={[
                        styles.featureItem,
                        {
                          opacity: featureAnims[index],
                          transform: [{
                            translateX: featureAnims[index].interpolate({
                              inputRange: [0, 1],
                              outputRange: [20, 0]
                            })
                          }]
                        }
                      ]}
                    >
                      <View style={styles.featureDot} />
                      <Text style={styles.featureText}>{text}</Text>
                    </Animated.View>
                  ))}
                </View>
              </Animated.View>
            </View>

            <View style={styles.bottomSection}>
              <Text style={styles.bottomTitle}>הצטרף לביידים שלך!</Text>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => navigation.navigate('Payment', route.params)}
                style={styles.mainButton}
              >
                <LinearGradient
                  colors={['#a855f7', '#6366f1']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.mainGradient}
                >
                  <Text style={styles.mainButtonText}>המשך</Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.footer}>
                <Text style={styles.footerText}>הרכישה מופיעה בדיסקרטיות</Text>
                <Text style={styles.footerText}>ביטול בכל עת • גמילה סופית מפורנו</Text>
              </View>
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1 },
  safe: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  mainTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 32,
  },
  subtitle: {
    color: '#e0f2fe',
    fontFamily: 'Inter_400Regular',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 16,
  },
  dateBox: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 40,
    marginBottom: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  date: {
    color: '#0f172a',
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    textAlign: 'center',
  },
  discountCard: {
    backgroundColor: 'rgba(15,23,42,0.95)',
    borderRadius: 24,
    padding: 28,
    marginBottom: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  discountTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    marginBottom: 8,
  },
  discountSubtitle: {
    color: '#cbd5e1',
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  claimButton: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 48,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  claimText: {
    color: '#0f172a',
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
  },
  featuresContainer: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10b981',
  },
  featureText: {
    color: '#e0f2fe',
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    flex: 1,
  },
  bottomSection: {
    gap: 16,
  },
  bottomTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    textAlign: 'center',
  },
  mainButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
  mainGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  mainButtonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
  },
  footer: {
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  footerText: {
    color: '#cbd5e1',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    textAlign: 'center',
  },
});
