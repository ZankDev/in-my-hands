import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

const background = ['#050814', '#0a0f22', '#0f162f'];

export default function ProfileEditScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastSavedLocally, setLastSavedLocally] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { supabase } = require('../lib/supabase');
        const { getPreferences } = require('../lib/persistence');

        const prefs = await getPreferences();
        if (prefs.profileName) setName(prefs.profileName);
        if (prefs.profileEmail) setEmail(prefs.profileEmail);

        const { data } = await supabase.auth.getUser();
        if (!mounted) return;
        const user = data?.user;
        if (user?.user_metadata?.full_name) setName(user.user_metadata.full_name);
        if (user?.email) setEmail(user.email);
      } catch (e) {
        // ignore load failure
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const saveProfile = async () => {
    if (!name.trim() && !email.trim()) {
      Alert.alert('שגיאה', 'הזן שם או אימייל לעדכון.');
      return;
    }
    setLoading(true);
    try {
      const { supabase } = require('../lib/supabase');
      const { savePreferences } = require('../lib/persistence');

      // Always save locally first (no network requirement)
      await savePreferences({
        profileName: name.trim(),
        profileEmail: email.trim(),
      });
      setLastSavedLocally(new Date());

      // Try to sync to Supabase, but don't block success on failure
      const payload = {};
      if (name.trim()) payload.data = { full_name: name.trim() };
      if (email.trim()) payload.email = email.trim();
      try {
        const { error } = await supabase.auth.updateUser(payload);
        if (error) {
          Alert.alert('נשמר מקומית', 'שמירת ענן נכשלה אבל הפרטים עודכנו מקומית. אפשר לנסות שוב כשיש רשת.');
          return;
        }
      } catch (syncErr) {
        Alert.alert('נשמר מקומית', 'שמירת ענן נכשלה אבל הפרטים עודכנו מקומית.');
        return;
      }

      Alert.alert('עודכן', 'הפרופיל נשמר בהצלחה.', [
        { text: 'סגור', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('שגיאה', e?.message || 'עדכון נכשל.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={background} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
            <Text style={styles.title}>עריכת פרופיל</Text>
            <Text style={styles.subtitle}>סנכרון ל-Supabase כדי לשמור את השינויים.</Text>
            {lastSavedLocally && (
              <Text style={styles.muted}>נשמר מקומית: {lastSavedLocally.toLocaleString()}</Text>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>שם מלא</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person" size={18} color="#9ca3af" />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="הקלד שם"
                  placeholderTextColor="#6b7280"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>אימייל</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail" size={18} color="#9ca3af" />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="name@example.com"
                  placeholderTextColor="#6b7280"
                  style={styles.input}
                />
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={saveProfile}
              disabled={loading}
              style={styles.saveButtonContainer}
            >
              <LinearGradient
                colors={loading ? ['#4b5563', '#374151'] : ['#a855f7', '#6366f1']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.saveButton}
              >
                <Ionicons name="save" size={18} color="#fff" />
                <Text style={styles.saveButtonText}>{loading ? 'שומר...' : 'שמור'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  content: { padding: 20, flexGrow: 1 },
  title: {
    color: '#fff',
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 6,
    writingDirection: 'rtl',
  },
  subtitle: {
    color: '#cbd5e1',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    writingDirection: 'rtl',
  },
  muted: {
    color: '#94a3b8',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 8,
    writingDirection: 'rtl',
  },
  field: { marginBottom: 16 },
  label: {
    color: '#e5e7eb',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    marginBottom: 8,
    writingDirection: 'rtl',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  input: {
    flex: 1,
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    textAlign: 'right',
  },
  saveButtonContainer: { marginTop: 12 },
  saveButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    borderRadius: 14,
  },
  saveButtonText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 16, writingDirection: 'rtl' },
});
