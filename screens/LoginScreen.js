import React, { useState, useRef, useEffect } from 'react';
import {
  ImageBackground,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Alert,
  I18nManager,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { supabase } from '../lib/supabase';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const backgroundImage = require('../assets/firstscreen.png');

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('שגיאה', 'אנא מלא את כל השדות');
      return;
    }

    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        Alert.alert('שגיאה בהתחברות', error.message);
        setIsLoading(false);
        return;
      }

      // Navigate to Dashboard after successful login
      navigation.navigate('Dashboard');
    } catch (error) {
      Alert.alert('שגיאה', 'אירעה שגיאה בהתחברות');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider.toLowerCase(),
        options: {
          redirectTo: 'myapp://dashboard',
        },
      });

      if (error) {
        Alert.alert('שגיאה', error.message);
      }
    } catch (error) {
      Alert.alert('שגיאה', 'אירעה שגיאה בהתחברות');
    }
  };

  const handleForgotPress = () => {
    setResetEmail(email || '');
    setShowResetModal(true);
  };

  const handleSendReset = async () => {
    if (!resetEmail) {
      Alert.alert('שגיאה', 'אנא הזן אימייל לאיפוס');
      return;
    }

    setResetLoading(true);
    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
        redirectTo: 'myapp://reset',
      });

      if (error) {
        Alert.alert('שגיאה', error.message || 'לא ניתן לשלוח קישור לאיפוס');
        setResetLoading(false);
        return;
      }

      Alert.alert('נשלח', 'קישור לאיפוס הסיסמה נשלח לכתובת האימייל');
      setShowResetModal(false);
    } catch (err) {
      Alert.alert('שגיאה', 'אירעה שגיאה בבקשה');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.85)', 'rgba(5,7,18,0.9)', 'rgba(5,7,18,0.95)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
          >
            <Animated.View
              style={[
                styles.content,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.brandContainer}>
                  <LinearGradient
                    colors={['#a855f7', '#6366f1']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.brandCircle}
                  >
                    <Text style={styles.brandText}>ביידים שלך</Text>
                  </LinearGradient>
                </View>
                <Text style={styles.welcomeText}>ברוך הבא חזרה</Text>
                <Text style={styles.subtitle}>התחבר כדי להמשיך את המסע שלך</Text>
              </View>

              {/* Login Form */}
              <View style={styles.form}>
                {/* Email Input */}
                <View style={styles.inputContainer}>
                  <View style={styles.inputWrapper}>
                    <Ionicons name="mail-outline" size={20} color="#94a3b8" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="אימייל"
                      placeholderTextColor="#64748b"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      textAlign="right"
                    />
                  </View>
                </View>

                {/* Password Input */}
                <View style={styles.inputContainer}>
                  <View style={styles.inputWrapper}>
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeButton}
                    >
                      <Ionicons
                        name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                        size={20}
                        color="#94a3b8"
                      />
                    </TouchableOpacity>
                    <TextInput
                      style={styles.input}
                      placeholder="סיסמה"
                      placeholderTextColor="#64748b"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      textAlign="right"
                    />
                  </View>
                </View>

                {/* Forgot Password */}
                <TouchableOpacity style={styles.forgotPassword} onPress={handleForgotPress}>
                  <Text style={styles.forgotPasswordText}>שכחת סיסמה?</Text>
                </TouchableOpacity>

                {/* Login Button */}
                <TouchableOpacity
                  style={styles.loginButton}
                  activeOpacity={0.9}
                  onPress={handleLogin}
                  disabled={isLoading}
                >
                  <LinearGradient
                    colors={['#a855f7', '#6366f1']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.loginGradient}
                  >
                    {isLoading ? (
                      <Text style={styles.loginButtonText}>מתחבר...</Text>
                    ) : (
                      <Text style={styles.loginButtonText}>התחבר</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* Divider */}
                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>או התחבר עם</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Social Login Buttons */}
                <View style={styles.socialButtons}>
                  <TouchableOpacity
                    style={styles.socialButton}
                    onPress={() => handleSocialLogin('Google')}
                  >
                    <Ionicons name="logo-google" size={24} color="#ffffff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.socialButton}
                    onPress={() => handleSocialLogin('Apple')}
                  >
                    <Ionicons name="logo-apple" size={24} color="#ffffff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.socialButton}
                    onPress={() => handleSocialLogin('Facebook')}
                  >
                    <Ionicons name="logo-facebook" size={24} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Sign Up Link */}
              <View style={styles.signupContainer}>
                <TouchableOpacity onPress={() => navigation.navigate('Survey')}>
                  <Text style={styles.signupLink}>התחל כאן</Text>
                </TouchableOpacity>
                <Text style={styles.signupText}>עדיין לא רשום? </Text>
              </View>
            
            <Modal visible={showResetModal} transparent animationType="slide">
              <View style={styles.resetOverlay}>
                <View style={styles.resetCard}>
                  <Text style={styles.resetTitle}>איפוס סיסמה</Text>
                  <Text style={styles.resetSubtitle}>הזן את כתובת האימייל שלך לקבלת קישור לאיפוס</Text>
                  <TextInput
                    value={resetEmail}
                    onChangeText={setResetEmail}
                    placeholder="אימייל"
                    placeholderTextColor="#94a3b8"
                    style={styles.resetInput}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    textAlign="right"
                  />

                  <TouchableOpacity style={styles.resetButton} onPress={handleSendReset} disabled={resetLoading}>
                    {resetLoading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.resetButtonText}>שלח קישור איפוס</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => setShowResetModal(false)} style={styles.resetCancel}>
                    <Text style={styles.resetCancelText}>ביטול</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
            </Animated.View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1 },
  safe: { flex: 1 },
  container: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  brandContainer: {
    marginBottom: 24,
  },
  brandCircle: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 30,
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 10,
  },
  brandText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
  },
  welcomeText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    marginBottom: 8,
    writingDirection: 'rtl',
  },
  subtitle: {
    color: '#94a3b8',
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    writingDirection: 'rtl',
  },
  form: {
    gap: 16,
  },
  inputContainer: {
    marginBottom: 4,
  },
  inputWrapper: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: 'rgba(30,41,59,0.6)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(148,163,184,0.2)',
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginLeft: 12,
  },
  input: {
    flex: 1,
    color: '#ffffff',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    paddingVertical: 0,
  },
  eyeButton: {
    padding: 8,
    marginRight: 4,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: -8,
    marginBottom: 8,
  },
  forgotPasswordText: {
    color: '#a855f7',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    writingDirection: 'rtl',
  },
  loginButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
    marginTop: 8,
  },
  loginGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButtonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
    writingDirection: 'rtl',
  },
  divider: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(148,163,184,0.2)',
  },
  dividerText: {
    color: '#64748b',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    marginHorizontal: 16,
    writingDirection: 'rtl',
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  socialButton: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(30,41,59,0.6)',
    borderWidth: 1.5,
    borderColor: 'rgba(148,163,184,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signupContainer: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    marginTop: 32,
  },
  signupText: {
    color: '#94a3b8',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    writingDirection: 'rtl',
  },
  signupLink: {
    color: '#a855f7',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
    writingDirection: 'rtl',
  },
  resetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resetCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#0b1220',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  resetTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    marginBottom: 6,
    textAlign: 'center',
  },
  resetSubtitle: {
    color: '#94a3b8',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'center',
  },
  resetInput: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    color: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  resetButton: {
    backgroundColor: '#a855f7',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
  },
  resetCancel: {
    marginTop: 10,
    alignItems: 'center',
  },
  resetCancelText: {
    color: '#94a3b8',
    fontFamily: 'Inter_600SemiBold',
  },
});
