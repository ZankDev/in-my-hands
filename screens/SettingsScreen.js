import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Animated,
  Switch,
  Dimensions,
  I18nManager,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

I18nManager.forceRTL(true);

const { width } = Dimensions.get('window');

export default function SettingsScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('settings');
  const [preferences, setPreferences] = useState({ notificationsEnabled: true, dailyReminder: true, weeklyReport: false });
  const [profile, setProfile] = useState({ name: '', email: '', age: '' });
  const [cleanStartAt, setCleanStartAt] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const formatDate = (value) => {
    if (!value) return '';
    const d = value instanceof Date ? value : new Date(String(value));
    if (Number.isNaN(d.getTime())) return '';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}.${month}.${d.getFullYear()}`;
  };

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const { getPreferences, getSurveyData, getCleanStart } = require('../lib/persistence');
        const prefs = await getPreferences();
        const survey = await getSurveyData();
        const start = await getCleanStart();

        let name = survey?.payload?.full_name || survey?.payload?.fullName || 'משתמש אנונימי';
        let email = survey?.payload?.email || '';
        const age = survey?.payload?.age ? String(survey.payload.age) : '';

        try {
          const { supabase } = require('../lib/supabase');
          const { data } = await supabase.auth.getUser();
          email = data?.user?.email || email;
          if (data?.user?.user_metadata?.full_name) {
            name = data.user.user_metadata.full_name;
          }
        } catch (e) {}

        if (!mounted) return;
        setPreferences({
          notificationsEnabled: prefs.notificationsEnabled ?? true,
          dailyReminder: prefs.dailyReminder ?? true,
          weeklyReport: prefs.weeklyReport ?? false,
        });
        setProfile({
          name: prefs.profileName || name,
          email: prefs.profileEmail || email || 'אין אימייל',
          age,
        });
        setCleanStartAt(start ? new Date(start) : null);
      } catch (e) {}
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const handlePreferenceChange = (key, value) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: value };
      try {
        const { savePreferences } = require('../lib/persistence');
        savePreferences(next);
      } catch (e) {}
      return next;
    });
  };

  const settingsSections = [
    {
      title: 'התראות',
      items: [
        { icon: 'notifications', label: 'התראות', toggleKey: 'notificationsEnabled' },
        { icon: 'alarm', label: 'תזכורת יומית', toggleKey: 'dailyReminder' },
        { icon: 'calendar', label: 'דוח שבועי', toggleKey: 'weeklyReport' },
      ],
    },
    {
      title: 'חשבון',
      items: [
        { icon: 'person', label: 'שם מלא', valueLabel: profile.name || 'משתמש אנונימי' },
        { icon: 'mail', label: 'אימייל', valueLabel: profile.email || 'אין אימייל' },
        { icon: 'time', label: 'תאריך התחלה', valueLabel: cleanStartAt ? formatDate(cleanStartAt) : 'עדיין לא התחלת' },
      ],
    },
    {
      title: 'מידע נוסף',
      items: [
        { icon: 'document-text', label: 'גיל', valueLabel: profile.age ? profile.age : 'לא צוין' },
      ],
    },
  ];

  return (
    <LinearGradient colors={['#050814', '#090f24', '#0d142e']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <Text style={styles.headerTitle}>הגדרות</Text>
        </Animated.View>

        {/* Settings Content */}
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Animated.View style={{ opacity: fadeAnim }}>
            {/* Profile Card */}
            <View style={styles.profileCard}>
              <LinearGradient
                colors={['rgba(168,85,247,0.2)', 'rgba(99,102,241,0.2)']}
                style={styles.profileGradient}
              >
                <View style={styles.avatarContainer}>
                  <LinearGradient
                    colors={['#7c3aed', '#4f46e5']}
                    style={styles.avatar}
                  >
                    <Text style={styles.avatarText}>{profile.name ? profile.name.charAt(0) : '👤'}</Text>
                  </LinearGradient>
                </View>
                <View style={styles.profileInfo}>
                  <Text numberOfLines={1} ellipsizeMode="tail" style={styles.profileName}>{profile.name || 'משתמש אנונימי'}</Text>
                  <Text numberOfLines={1} ellipsizeMode="tail" style={styles.profileEmail}>{profile.email || 'אין אימייל'}</Text>
                </View>
                <TouchableOpacity
                  accessibilityLabel="ערוך פרופיל"
                  style={[styles.editButton, I18nManager.isRTL ? { left: 18 } : { right: 18 }]}
                  onPress={() => navigation.navigate('ProfileEdit')}
                >
                  <Ionicons name="create-outline" size={18} color="#fff" />
                </TouchableOpacity>
              </LinearGradient>
            </View>

            {/* Settings Sections */}
            {settingsSections.map((section, sectionIndex) => (
              <View key={sectionIndex} style={styles.section}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <View style={styles.sectionCard}>
                  {section.items.map((item, itemIndex) => (
                    <View key={itemIndex}>
                      <TouchableOpacity
                        style={styles.settingItem}
                        onPress={item.action}
                        activeOpacity={item.action ? 0.7 : 1}
                        disabled={!item.action && !item.toggleKey}
                      >
                        <View style={styles.settingLeft}>
                          <View style={styles.settingIconContainer}>
                            <Ionicons name={item.icon} size={22} color="#a855f7" />
                          </View>
                          <Text style={styles.settingLabel}>{item.label}</Text>
                        </View>
                        <View style={styles.settingRight}>
                          {item.toggleKey ? (
                            <Switch
                              value={!!preferences[item.toggleKey]}
                              onValueChange={(val) => handlePreferenceChange(item.toggleKey, val)}
                              trackColor={{ false: '#334155', true: '#a855f7' }}
                              thumbColor={preferences[item.toggleKey] ? '#ffffff' : '#94a3b8'}
                            />
                          ) : item.valueLabel ? (
                            <Text style={styles.valueLabel}>{item.valueLabel}</Text>
                          ) : item.hasArrow ? (
                            <Ionicons name="chevron-back" size={20} color="#64748b" />
                          ) : null}
                        </View>
                      </TouchableOpacity>
                      {itemIndex < section.items.length - 1 && (
                        <View style={styles.divider} />
                      )}
                    </View>
                  ))}
                </View>
              </View>
            ))}

            {/* Logout Button */}
            <TouchableOpacity style={styles.logoutButton} activeOpacity={0.8}>
              <LinearGradient
                colors={['rgba(239,68,68,0.2)', 'rgba(220,38,38,0.2)']}
                style={styles.logoutGradient}
              >
                <Ionicons name="log-out-outline" size={22} color="#ef4444" />
                <Text style={styles.logoutText}>התנתק</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={{ height: 100 }} />
          </Animated.View>
        </ScrollView>

        {/* Navigation Bar */}
        <View style={styles.navBar}>
          <LinearGradient
            colors={['rgba(30,41,59,0.98)', 'rgba(15,23,42,0.98)']}
            style={styles.navGradient}
          >
            <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('settings')}>
              <View style={[styles.iconContainer, activeTab === 'settings' && styles.activeIconContainer]}>
                <Ionicons
                  name={activeTab === 'settings' ? 'settings' : 'settings-outline'}
                  size={26}
                  color={activeTab === 'settings' ? '#a855f7' : '#94a3b8'}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navItem}
              onPress={() => {
                setActiveTab('map');
                navigation.navigate('RoadMap');
              }}
            >
              <View style={[styles.iconContainer, activeTab === 'map' && styles.activeIconContainer]}>
                <Ionicons
                  name={activeTab === 'map' ? 'map' : 'map-outline'}
                  size={26}
                  color={activeTab === 'map' ? '#a855f7' : '#94a3b8'}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Dashboard')}>
              <View style={[styles.iconContainer, activeTab === 'home' && styles.activeIconContainer]}>
                <Ionicons
                  name={activeTab === 'home' ? 'home' : 'home-outline'}
                  size={28}
                  color={activeTab === 'home' ? '#a855f7' : '#94a3b8'}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navItem}
              onPress={() => {
                setActiveTab('community');
                navigation.navigate('Community');
              }}
            >
              <View style={[styles.iconContainer, activeTab === 'community' && styles.activeIconContainer]}>
                <Ionicons
                  name={activeTab === 'community' ? 'people' : 'people-outline'}
                  size={26}
                  color={activeTab === 'community' ? '#a855f7' : '#94a3b8'}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navItem}
              onPress={() => {
                setActiveTab('progress');
                navigation.navigate('Progress');
              }}
            >
              <View style={[styles.iconContainer, activeTab === 'progress' && styles.activeIconContainer]}>
                <Ionicons
                  name={activeTab === 'progress' ? 'stats-chart' : 'stats-chart-outline'}
                  size={26}
                  color={activeTab === 'progress' ? '#a855f7' : '#94a3b8'}
                />
              </View>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    writingDirection: 'rtl',
    textAlign: 'right',
    flex: 1,
  },
  scrollView: { flex: 1 },
  scrollContent: { paddingTop: 20, paddingHorizontal: 20 },
  profileCard: {
    borderRadius: 20,
    overflow: 'visible',
    marginBottom: 24,
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  profileGradient: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.14)',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 20,
  },
  avatarContainer: {
    marginStart: 14,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  avatarText: {
    fontSize: 30,
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
  },
  profileInfo: {
    flex: 1,
    alignItems: 'flex-end',
    paddingRight: 8,
  },
  profileName: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    marginBottom: 2,
    writingDirection: 'rtl',
    textAlign: 'right',
  },
  profileEmail: {
    color: '#9aa6b2',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    writingDirection: 'rtl',
    textAlign: 'right',
  },
  editButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#7c3aed',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: '50%',
    marginTop: -22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)'
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#94a3b8',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sectionCard: {
    backgroundColor: 'rgba(30,41,59,0.6)',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  settingItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingLeft: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    flex: 1,
  },
  settingIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(168,85,247,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  settingLabel: {
    color: '#ffffff',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    writingDirection: 'rtl',
  },
  settingRight: {
    marginLeft: 12,
  },
  valueLabel: {
    color: '#cbd5e1',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    writingDirection: 'rtl',
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: 16,
  },
  logoutButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
  },
  logoutGradient: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
  },
  logoutText: {
    color: '#ef4444',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    writingDirection: 'rtl',
  },
  navBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  navGradient: { flexDirection: 'row-reverse', paddingVertical: 12, paddingHorizontal: 8, paddingBottom: 20 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconContainer: { width: 56, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  activeIconContainer: { backgroundColor: 'rgba(168,85,247,0.15)', borderWidth: 1, borderColor: 'rgba(168,85,247,0.3)' },
});


