import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  Animated,
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  I18nManager,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import {
  Inter_100Thin,
  Inter_200ExtraLight,
  Inter_300Light,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  Inter_900Black,
  useFonts,
} from '@expo-google-fonts/inter';

// Enable RTL for the entire app
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import SurveyScreen from './screens/SurveyScreen';
import SummaryScreen from './screens/SummaryScreen';
import GraphScreen from './screens/GraphScreen';
import PronsScreen from './screens/PronsScreen';
import ConsScreen from './screens/ConsScreen';
import SignatureScreen from './screens/SignatureScreen';
import CommitmentScreen from './screens/CommitmentScreen';
import MotivationScreen from './screens/MotivationScreen';
import RecoveryPlanScreen from './screens/RecoveryPlanScreen';
import RoadMapScreen from './screens/RoadMapScreen';
import PaymentScreen from './screens/PaymentScreen';
import CommunityScreen from './screens/CommunityScreen';
import SettingsScreen from './screens/SettingsScreen';
import ProgressScreen from './screens/ProgressScreen';
import ProfileEditScreen from './screens/ProfileEditScreen';
import LessonsScreen from './screens/LessonsScreen';
import LessonContentScreen from './screens/LessonContentScreen';
import QuizScreen from './screens/QuizScreen';
import LessonCommitmentScreen from './screens/LessonCommitmentScreen';
import GuidedImageryScreen from './screens/GuidedImageryScreen';
import MeditationScreen from './screens/MeditationScreen';

const backgroundImage = require('./assets/firstscreen.png');
const Stack = createNativeStackNavigator();

function HomeScreen({ navigation }) {
  const [typedSubtitle, setTypedSubtitle] = useState('');
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const subtitleToType =
    'בוא נבדוק מי שולט בהרגל - אתה או הוא. נעשה את זה יחד, בקצב שמתאים לך.';

  useEffect(() => {
    Animated.timing(heroOpacity, {
      toValue: 1,
      duration: 900,
      useNativeDriver: true,
      delay: 150,
    }).start();

    let index = 0;
    const interval = setInterval(() => {
      index += 1;
      setTypedSubtitle(subtitleToType.slice(0, index));
      if (index >= subtitleToType.length) {
        clearInterval(interval);
      }
    }, 35);

    return () => clearInterval(interval);
  }, []);

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.35)', 'rgba(5,7,18,0.65)', 'rgba(5,7,18,0.85)']}
        style={styles.overlay}
      >
        <StatusBar style="light" />

        <SafeAreaView style={styles.safeArea}>
          <View style={styles.content}>
            <Animated.View
              style={[
                styles.hero,
                {
                  opacity: heroOpacity,
                  transform: [
                    { translateY: heroOpacity.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
                  ],
                },
              ]}
            >
              <Text style={styles.brand}>ביידים שלך</Text>
              <Text style={styles.heading}>ברוך הבא!</Text>
              <Text style={styles.subheading}>{typedSubtitle}</Text>
            </Animated.View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.whiteButton}
                activeOpacity={0.9}
                onPress={() => navigation.navigate('Survey')}
              >
                <View style={styles.buttonContent}>
                  <Ionicons name="chatbubbles-outline" size={18} color="#0b1021" />
                  <Text style={styles.whiteButtonText}>מלא שאלון</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.redButton}
                activeOpacity={0.9}
                onPress={() => navigation.navigate('Survey')}
              >
                <View style={styles.buttonContent}>
                  <Ionicons name="flash-outline" size={18} color="#ffffff" />
                  <Text style={styles.redButtonText}>באת בשביל גמילה מיידית?</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.darkButton}
                activeOpacity={0.82}
                onPress={() => navigation.navigate('Login')}
              >
                <View style={styles.buttonContent}>
                  <Ionicons name="log-in-outline" size={18} color="#e5e7eb" />
                  <Text style={styles.darkButtonText}>יש לך כבר משתמש?</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_100Thin,
    Inter_200ExtraLight,
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Inter_900Black,
  });

  useEffect(() => {
    // Monkey-patch console methods to also write into our logger
    let logger = null;
    try {
      logger = require('./lib/logger');
    } catch (e) {
      logger = null;
    }

    if (!logger) return undefined;

    const safeStringify = (args) => {
      try {
        return args.map(a => {
          try { return typeof a === 'string' ? a : JSON.stringify(a); } catch (e) { return String(a); }
        }).join(' ');
      } catch (e) {
        return String(args);
      }
    };

    const origLog = console.log;
    const origWarn = console.warn;
    const origError = console.error;

    console.log = (...args) => {
      try { origLog(...args); } catch (e) {}
      try { logger.logEvent('console_log', { message: safeStringify(args) }); } catch (e) {}
    };
    console.warn = (...args) => {
      try { origWarn(...args); } catch (e) {}
      try { logger.logEvent('console_warn', { message: safeStringify(args) }); } catch (e) {}
    };
    console.error = (...args) => {
      try { origError(...args); } catch (e) {}
      try { logger.logEvent('console_error', { message: safeStringify(args) }); } catch (e) {}
    };

    return () => {
      console.log = origLog;
      console.warn = origWarn;
      console.error = origError;
    };
  }, []);

  useEffect(() => {
    // On app start check for local survey metadata and log/export it so it can be pulled to PC
    (async () => {
      try {
        const { isSurveyCompleted, getSurveyData } = require('./lib/persistence');
        const logger = require('./lib/logger');
        const completed = await isSurveyCompleted();
        const data = await getSurveyData();
        if (completed || (data && Object.keys(data).length > 0)) {
          await logger.logEvent('metadata_check', { exists: true, completed: !!completed });
          await logger.exportMetadata({ surveyData: data, surveyCompleted: !!completed });
        } else {
          await logger.logEvent('metadata_check', { exists: false });
        }
      } catch (e) {
        console.warn('App metadata check failed', e?.message || e);
      }
    })();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Survey" component={SurveyScreen} />
            <Stack.Screen name="Summary" component={SummaryScreen} />
            <Stack.Screen name="Graph" component={GraphScreen} />
            <Stack.Screen name="Prons" component={PronsScreen} />
            <Stack.Screen name="Cons" component={ConsScreen} />
            <Stack.Screen name="Signature" component={SignatureScreen} />
            <Stack.Screen name="Commitment" component={CommitmentScreen} />
            <Stack.Screen name="Motivation" component={MotivationScreen} />
            <Stack.Screen name="RecoveryPlan" component={RecoveryPlanScreen} />
            <Stack.Screen name="RoadMap" component={RoadMapScreen} />
            <Stack.Screen name="Payment" component={PaymentScreen} />
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="Community" component={CommunityScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
            <Stack.Screen name="Progress" component={ProgressScreen} />
            <Stack.Screen name="Lessons" component={LessonsScreen} />
            <Stack.Screen name="LessonContent" component={LessonContentScreen} />
            <Stack.Screen name="Quiz" component={QuizScreen} />
            <Stack.Screen name="LessonCommitment" component={LessonCommitmentScreen} />
            <Stack.Screen name="GuidedImagery" component={GuidedImageryScreen} />
            <Stack.Screen name="Meditation" component={MeditationScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1 },
  safeArea: { flex: 1, paddingHorizontal: 24 },
  content: { flex: 1, justifyContent: 'space-between', paddingVertical: 32 },
  hero: {
    alignItems: 'center',
    paddingTop: 56,
    maxWidth: 360,
    alignSelf: 'center',
  },
  brand: {
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
    fontSize: 18,
    letterSpacing: 0.4,
    marginBottom: 12,
    textAlign: 'center',
  },
  heading: {
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
    fontSize: 32,
    marginBottom: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 12,
  },
  subheading: {
    fontFamily: 'Inter_400Regular',
    color: '#e8ecf4',
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 360,
    textAlign: 'center',
    opacity: 0.96,
  },
  actions: {
    paddingBottom: Platform.OS === 'ios' ? 30 : 22,
    gap: 12,
    alignItems: 'center',
    width: '100%',
  },
  whiteButton: {
    backgroundColor: '#ffffff',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 10 },
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  whiteButtonText: {
    fontFamily: 'Inter_700Bold',
    color: '#0b1021',
    fontSize: 16,
    textAlign: 'center',
  },
  redButton: {
    backgroundColor: '#e35f55',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
    shadowColor: '#d9534f',
    shadowOpacity: 0.42,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
  },
  redButtonText: {
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
    fontSize: 16,
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  darkButton: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  darkButtonText: {
    fontFamily: 'Inter_600SemiBold',
    color: '#e5e7eb',
    fontSize: 14,
    textAlign: 'center',
  },
  buttonContent: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    justifyContent: 'center',
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#050814',
  },
});
