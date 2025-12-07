import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  ImageBackground,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { setPaid } from '../lib/subscription';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
let Clipboard = null;
try {
  Clipboard = require('expo-clipboard');
} catch (e) {
  Clipboard = null;
}

const backgroundImage = require('../assets/calcbg.png');

const PRODUCT_IDS = {
  monthly: 'inmyhands_monthly_ils',
  yearly: 'inmyhands_yearly_ils',
};

let InAppPurchases = null;
try {
  InAppPurchases = require('expo-in-app-purchases');
} catch (error) {
  console.warn('In-app purchases module unavailable', error);
  InAppPurchases = null;
}

const plans = [
  {
    id: 'monthly',
    name: '1 month',
    price: '₪49.9',
    originalPrice: null,
    period: 'לחודש',
    productId: PRODUCT_IDS.monthly,
    savePercent: null,
    color: ['#3b82f6', '#2563eb'],
    popular: false,
  },
  {
    id: 'quarterly',
    name: '3 months',
    price: '₪119.9',
    originalPrice: '₪149.7',
    period: 'ל-3 חודשים',
    productId: PRODUCT_IDS.monthly,
    savePercent: '60%',
    color: ['#f59e0b', '#d97706'],
    popular: true,
  },
  {
    id: 'yearly',
    name: '1 year',
    price: '₪199.9',
    originalPrice: '₪598.8',
    period: 'לשנה',
    productId: PRODUCT_IDS.yearly,
    savePercent: '51%',
    color: ['#10b981', '#059669'],
    popular: false,
  },
];

export default function PaymentScreen({ route, navigation }) {
  const [selectedPlan, setSelectedPlan] = useState('yearly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminProcessing, setAdminProcessing] = useState(false);
  const [priceOverrides, setPriceOverrides] = useState({});
  const [iapReady, setIapReady] = useState(false);
  const [showIapHelpModal, setShowIapHelpModal] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const purchaseListenerRef = useRef(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Try to setup IAP on both iOS and Android when available
    if (InAppPurchases) {
      setupIAP();
    }

    return () => {
      if (purchaseListenerRef.current) {
        purchaseListenerRef.current.remove();
      }
      if (InAppPurchases?.disconnectAsync) {
        InAppPurchases.disconnectAsync().catch(() => {});
      }
    };
  }, []);

  const setupIAP = async () => {
    if (!InAppPurchases) {
      Alert.alert('Notice', 'In-app purchases are unavailable on this device.');
      return;
    }
    try {
      const connectRes = await InAppPurchases.connectAsync();
      if (connectRes.responseCode !== InAppPurchases.IAPResponseCode.OK) {
        Alert.alert('שגיאה', 'לא ניתן להתחבר ל-Google Play Billing.');
        return;
      }

      const { results, responseCode } = await InAppPurchases.getProductsAsync(Object.values(PRODUCT_IDS));
      if (responseCode === InAppPurchases.IAPResponseCode.OK && results?.length) {
        const map = {};
        results.forEach((p) => {
          map[p.productId] = p.price;
        });
        setPriceOverrides(map);
      }

      purchaseListenerRef.current = InAppPurchases.setPurchaseListener(async ({ responseCode, results, errorCode }) => {
        if (responseCode === InAppPurchases.IAPResponseCode.OK && results) {
          for (const purchase of results) {
            if (
              purchase.purchaseState === InAppPurchases.IAPTransactionState.PURCHASED ||
              purchase.purchaseState === InAppPurchases.IAPTransactionState.RESTORED
            ) {
              try {
                await InAppPurchases.finishTransactionAsync(purchase, true);
              } catch (e) {}
              handlePurchaseSuccess(purchase.productId);
            }
          }
        } else if (responseCode === InAppPurchases.IAPResponseCode.USER_CANCELED) {
          setIsProcessing(false);
        } else {
          setIsProcessing(false);
          const msg = errorCode ? 'שגיאה בתשלום (' + errorCode + ')' : 'שגיאה בתשלום';
          Alert.alert('שגיאה', msg);
        }
      });

      setIapReady(true);
    } catch (error) {
      Alert.alert('שגיאה', error.message || 'תקלה בהגדרת רכישה.');
    }
  };

  const handlePurchaseSuccess = (productId) => {
    setIsProcessing(false);
    setPaid(true);
    navigation.navigate('RoadMap', { ...route.params, isPaid: true, productId });
    Alert.alert('תודה!', 'התשלום הצליח.');
  };

  const handlePayment = async () => {
    // Admin/referral shortcut
    if ((referralCode || '').trim().toLowerCase() === 'admin') {
      setShowAdminModal(true);
      return;
    }
    // If native IAP module is not available, guide the developer
    if (!InAppPurchases || Constants.appOwnership === 'expo') {
      // Show detailed help modal explaining how to enable IAP (dev-client / EAS build)
      setShowIapHelpModal(true);
      return;
    }
    const plan = plans.find((p) => p.id === selectedPlan);
    if (!plan?.productId) {
      Alert.alert('שגיאה', 'מוצר לא נמצא.');
      return;
    }
    if (!iapReady || !InAppPurchases) {
      Alert.alert('שגיאה', 'שירות התשלומים אינו זמין כרגע.');
      return;
    }
    setIsProcessing(true);
    try {
      await InAppPurchases.purchaseItemAsync(plan.productId);
    } catch (error) {
      setIsProcessing(false);
      Alert.alert('שגיאה', error.message || 'התשלום נכשל.');
    }
  };

  const handleAdminGrant = async () => {
    // basic admin flow: sign up or sign in the provided user and try to insert a subscription record
    setAdminProcessing(true);
    try {
      const { supabase } = require('../lib/supabase');
      if (!adminEmail || !adminPassword) {
        Alert.alert('שגיאה', 'יש להזין אימייל וסיסמה');
        setAdminProcessing(false);
        return;
      }

      // Try sign up first
      // If you deploy a server-side admin function, call it to create the user without email confirmation.
      const adminCreateUrl = process.env.EXPO_PUBLIC_ADMIN_CREATE_USER_URL || null;
      if (adminCreateUrl) {
        try {
          const { createUserViaAdminFunction } = require('../lib/adminCreateUser');
          await createUserViaAdminFunction(adminEmail, adminPassword);
        } catch (e) {
          console.warn('admin function create failed, falling back to client signUp', e.message || e);
        }
      }

      // Fallback to client signUp (may require email confirmation depending on your Supabase settings)
      let signRes = await supabase.auth.signUp({ email: adminEmail.trim(), password: adminPassword });
      if (signRes.error) {
        // If user already exists, try sign in
        if (signRes.error.message && signRes.error.message.toLowerCase().includes('already registered')) {
          const signin = await supabase.auth.signInWithPassword({ email: adminEmail.trim(), password: adminPassword });
          if (signin.error) {
            Alert.alert('שגיאה', signin.error.message || 'לא ניתן להיכנס בעזרת המשתמש הקיים');
            setAdminProcessing(false);
            return;
          }
        } else {
          Alert.alert('שגיאה', signRes.error.message || 'שגיאה ביצירת המשתמש');
          setAdminProcessing(false);
          return;
        }
      }

      // Try to create a subscription record (if your DB has a subscriptions table)
      try {
        await supabase.from('subscriptions').insert([{ email: adminEmail.trim(), plan: selectedPlan, active: true }]);
      } catch (e) {
        // ignore if table doesn't exist or other issue
        console.warn('subscriptions insert failed', e.message || e);
      }

      setShowAdminModal(false);
      setAdminProcessing(false);
      setPaid(true);
      Alert.alert('הושלם', 'מנוי ניתן בהצלחה למשתמש. מוביל אותך למפת הדרכים.');
      navigation.navigate('RoadMap', { ...route.params, isPaid: true, productId: 'admin_grant' });
    } catch (err) {
      console.error('admin grant failed', err);
      Alert.alert('שגיאה', err.message || 'הענקת המנוי נכשלה');
      setAdminProcessing(false);
    }
  };

  const handleDevSkip = async () => {
    try {
      const { setCleanStart } = await import('../lib/persistence');
      // Set clean start to 25 days ago
      const twentyFiveDaysAgo = new Date();
      twentyFiveDaysAgo.setDate(twentyFiveDaysAgo.getDate() - 25);
      await setCleanStart(twentyFiveDaysAgo.toISOString());
      
      setPaid(true);
      navigation.navigate('RoadMap', { ...route.params, isPaid: true, productId: 'dev_skip' });
    } catch (error) {
      console.warn('Dev skip error:', error);
      setPaid(true);
      navigation.navigate('RoadMap', { ...route.params, isPaid: true, productId: 'dev_skip' });
    }
  };

  const renderPlan = (plan) => {
    const isSelected = selectedPlan === plan.id;
    const perDay = plan.id === 'monthly' ? '1.36' : plan.id === 'quarterly' ? '0.44' : '0.55';
    
    return (
      <TouchableOpacity
        key={plan.id}
        activeOpacity={0.8}
        onPress={() => setSelectedPlan(plan.id)}
        style={[
          styles.planCard,
          isSelected && styles.planCardSelected,
          plan.popular && styles.planCardPopular,
        ]}
      >
        {plan.popular && (
          <View style={styles.mostPopularBanner}>
            <Text style={styles.mostPopularText}>MOST POPULAR</Text>
          </View>
        )}

        <View style={styles.planContent}>
          <View style={styles.planLeft}>
            <View style={styles.radioContainer}>
              <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                {isSelected && <View style={styles.radioInner} />}
              </View>
            </View>
          </View>

          <View style={styles.planCenter}>
            <Text style={styles.planName}>{plan.name}</Text>
            {plan.savePercent && (
              <View style={styles.saveBadge}>
                <Text style={styles.saveText}>SAVE {plan.savePercent}</Text>
              </View>
            )}
            <View style={styles.priceRow}>
              {plan.originalPrice && (
                <Text style={styles.originalPrice}>{plan.originalPrice}</Text>
              )}
              <Text style={styles.finalPrice}>{plan.price}</Text>
            </View>
          </View>

          <View style={styles.planRight}>
            <View style={styles.perDayContainer}>
              <Text style={styles.perDayAmount}>
                <Text style={styles.shekelSign}>₪ </Text>
                <Text style={styles.zeroBig}>{perDay.split('.')[0]}</Text>
                <Text style={styles.decimal}>.{perDay.split('.')[1]}</Text>
              </Text>
              <Text style={styles.perDayLabel}>PER DAY</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.75)', 'rgba(5,7,18,0.85)', 'rgba(5,7,18,0.92)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <Animated.View
            style={[
              styles.container,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={28} color="#ffffff" />
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={styles.title}>בחר את התכנית שלך</Text>
              <Text style={styles.subtitle}>
                השקע בעצמך והצטרף לאלפי אנשים שכבר שינו את חייהם
              </Text>
            </View>

            <ScrollView
              style={styles.scrollView}
              showsVerticalScrollIndicator={false}
            >
              {plans.map(renderPlan)}

              <View style={styles.guaranteeBox}>
                <Ionicons name="shield-checkmark" size={32} color="#10b981" />
                <Text style={styles.guaranteeTitle}>ערבות החזר כספי מלא</Text>
                <Text style={styles.guaranteeText}>
                  30 יום להחזר כספי מלא ללא שאלות. אם זה לא עובד בשבילך, תקבל החזר מלא.
                </Text>
              </View>
            </ScrollView>

            <View style={styles.referralContainer}>
              <Text style={styles.referralLabel}>Referral code - קוד הנחה</Text>
              <TextInput
                placeholder="Enter code"
                placeholderTextColor="#94a3b8"
                value={referralCode}
                onChangeText={setReferralCode}
                style={styles.referralInput}
                textAlign="right"
                autoCapitalize="none"
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={handlePayment}
              disabled={isProcessing}
              style={styles.paymentButtonContainer}
            >
              <LinearGradient
                colors={isProcessing ? ['#6b7280', '#4b5563'] : ['#10b981', '#059669']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.paymentButton}
              >
                {isProcessing ? (
                  <Text style={styles.paymentButtonText}>מעבד תשלום...</Text>
                ) : (
                  <>
                    <Ionicons name="lock-closed" size={20} color="#ffffff" />
                    <Text style={styles.paymentButtonText}>המשך לתשלום מאובטח</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {__DEV__ && (
              <TouchableOpacity style={styles.devSkipButton} onPress={handleDevSkip} activeOpacity={0.7}>
                <Text style={styles.devSkipText}>Skip payment (dev)</Text>
              </TouchableOpacity>
            )}

            <Modal visible={showAdminModal} transparent animationType="slide">
              <View style={styles.modalOverlay}>
                <View style={styles.modalCard}>
                  <Text style={styles.modalTitle}>Admin Grant - הזן אימייל וסיסמה</Text>
                  <TextInput
                    value={adminEmail}
                    onChangeText={setAdminEmail}
                    placeholder="user@example.com"
                    placeholderTextColor="#94a3b8"
                    style={styles.modalInput}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    textAlign="right"
                  />
                  <TextInput
                    value={adminPassword}
                    onChangeText={setAdminPassword}
                    placeholder="password"
                    placeholderTextColor="#94a3b8"
                    style={styles.modalInput}
                    secureTextEntry
                    textAlign="right"
                  />

                  <TouchableOpacity
                    style={styles.modalButton}
                    onPress={handleAdminGrant}
                    disabled={adminProcessing}
                  >
                    {adminProcessing ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.modalButtonText}>הענק מנוי</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => setShowAdminModal(false)} style={styles.modalCancel}>
                    <Text style={styles.modalCancelText}>ביטול</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            <Modal visible={showIapHelpModal} transparent animationType="slide">
              <View style={styles.modalOverlay}>
                <View style={styles.modalCard}>
                  <Text style={styles.modalTitle}>שירות רכישות לא זמין</Text>
                  <Text style={[styles.modalText, { marginBottom: 8 }]}>היישום רץ בתוך Expo Go או ללא מודול Native הנדרש. כדי להפעיל רכישות בתוך iOS עליך להריץ את האפליקציה ב-Dev Client או בבניית Standalone.</Text>
                  <Text style={styles.modalText}>הוראות מהירות:</Text>
                  <View style={{ marginTop: 8 }}>
                    <Text style={styles.commandText}>cd 'c:\\Users\\yarde\\Pictures\\my hands\\login-screen'</Text>
                    <Text style={styles.commandText}>expo install expo-in-app-purchases expo-dev-client</Text>
                    <Text style={styles.commandText}>expo prebuild</Text>
                    <Text style={styles.commandText}>expo run:ios    # or build with EAS: eas build --platform ios</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.modalButton}
                    onPress={async () => {
                      const commands = `cd 'c:\\Users\\yarde\\Pictures\\my hands\\login-screen'\nexpo install expo-in-app-purchases expo-dev-client\nexpo prebuild\nexpo run:ios  # or: eas build --platform ios`;
                      try {
                        if (Clipboard && Clipboard.setStringAsync) {
                          await Clipboard.setStringAsync(commands);
                        }
                        Alert.alert('הועתק', 'הפקודות הועתקו ללוח');
                      } catch (e) {
                        Alert.alert('שגיאה', 'העתקה נכשלה. העתק ידנית את הפקודות מהמסך.');
                      }
                    }}
                  >
                    <Text style={styles.modalButtonText}>העתק פקודות לביצוע</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => setShowIapHelpModal(false)} style={styles.modalCancel}>
                    <Text style={styles.modalCancelText}>סגור</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            <Text style={styles.secureText}>
              SSL תשלום מאובטח באמצעות | ביטול בכל עת
            </Text>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  closeButton: {
    alignSelf: 'flex-start',
    padding: 8,
    marginBottom: 10,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 8,
    writingDirection: 'rtl',
  },
  subtitle: {
    color: '#cbd5e1',
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    writingDirection: 'rtl',
  },
  scrollView: {
    flex: 1,
  },
  planCard: {
    backgroundColor: 'rgba(15,23,42,0.85)',
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'rgba(148,163,184,0.2)',
    overflow: 'hidden',
  },
  planCardSelected: {
    borderColor: '#a855f7',
    backgroundColor: 'rgba(168,85,247,0.15)',
  },
  planCardPopular: {
    borderColor: '#f59e0b',
    backgroundColor: 'rgba(245,158,11,0.1)',
  },
  mostPopularBanner: {
    backgroundColor: '#f59e0b',
    paddingVertical: 8,
    alignItems: 'center',
  },
  mostPopularText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  planContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  planLeft: {
    width: 40,
    alignItems: 'center',
  },
  radioContainer: {
    padding: 4,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#64748b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: '#a855f7',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#a855f7',
  },
  planCenter: {
    flex: 1,
    gap: 4,
  },
  planName: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
  },
  saveBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#f59e0b',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  saveText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  originalPrice: {
    color: '#94a3b8',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    textDecorationLine: 'line-through',
  },
  finalPrice: {
    color: '#10b981',
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
  },
  planRight: {
    alignItems: 'center',
  },
  perDayContainer: {
    alignItems: 'center',
  },
  perDayAmount: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  shekelSign: {
    color: '#94a3b8',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
  },
  zeroBig: {
    color: '#94a3b8',
    fontFamily: 'Inter_700Bold',
    fontSize: 48,
    lineHeight: 48,
  },
  decimal: {
    color: '#94a3b8',
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
  },
  perDayLabel: {
    color: '#64748b',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    marginTop: 2,
  },
  guaranteeBox: {
    backgroundColor: 'rgba(16,185,129,0.1)',
    borderRadius: 16,
    padding: 20,
    marginVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
  },
  guaranteeTitle: {
    color: '#10b981',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    marginTop: 8,
    marginBottom: 6,
    writingDirection: 'rtl',
  },
  guaranteeText: {
    color: '#cbd5e1',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    writingDirection: 'rtl',
  },
  paymentButtonContainer: {
    marginVertical: 16,
  },
  paymentButton: {
    paddingVertical: 18,
    borderRadius: 16,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  paymentButtonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    writingDirection: 'rtl',
  },
  devSkipButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.6)',
    marginBottom: 12,
  },
  devSkipText: {
    color: '#cbd5e1',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
  secureText: {
    color: '#94a3b8',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 20,
    writingDirection: 'rtl',
  },
  referralContainer: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  referralLabel: {
    color: '#cbd5e1',
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 8,
    writingDirection: 'rtl',
    textAlign: 'right',
  },
  referralInput: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#0b1220',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  modalTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    color: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  modalButton: {
    backgroundColor: '#10b981',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  modalButtonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
  },
  modalCancel: {
    marginTop: 10,
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#94a3b8',
    fontFamily: 'Inter_600SemiBold',
  },
});
