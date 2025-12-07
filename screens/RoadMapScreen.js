import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  ImageBackground,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  I18nManager,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Stop, Path } from 'react-native-svg';

I18nManager.forceRTL(true);

const backgroundImage = require('../assets/calcbg.png');
const { width } = Dimensions.get('window');

function generatePaidRoadmap(totalDays = 90) {
  const phases = [
    { title: 'התחלה', description: 'בניית יסודות והרגלים חדשים', icon: '🚀', color: ['#a855f7', '#9333ea'] },
    { title: 'התבססות', description: 'חיזוק ההרגלים החיוביים', icon: '🧭', color: ['#10b981', '#059669'] },
    { title: 'חוסן', description: 'בניית עמידות נפשית', icon: '🛡️', color: ['#3b82f6', '#2563eb'] },
    { title: 'שימור', description: 'הפיכה לאורח חיים קבוע', icon: '🏁', color: ['#06b6d4', '#0891b2'] },
  ];

  const roadmap = [];
  for (let i = 1; i <= totalDays; i++) {
    const phaseIndex = Math.min(phases.length - 1, Math.floor((i - 1) / Math.ceil(totalDays / phases.length)));
    const phase = phases[phaseIndex];
    const position = i % 3 === 0 ? 'center' : i % 2 === 0 ? 'right' : 'left';

    roadmap.push({
      day: i,
      title: `${phase.title} - יום ${i}`,
      description: phase.description,
      icon: phase.icon,
      color: phase.color,
      position,
      phase: phase.title,
    });
  }

  roadmap.push({
    day: totalDays + 1,
    title: 'חגיגה!',
    description: 'השלמת 90 ימים - הישג מדהים!',
    icon: '🎉',
    color: ['#f59e0b', '#d97706'],
    position: 'center',
    phase: 'סיום',
  });

  return roadmap;
}

export default function RoadMapScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('map');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  const roadmap = useMemo(() => generatePaidRoadmap(90), []);
  const lanes = useMemo(() => ({
    left: width * 0.25,
    center: width * 0.5,
    right: width * 0.75,
  }), []);

  const points = useMemo(() =>
    roadmap.map((item, idx) => {
      const x = lanes[item.position] || lanes.center;
      const y = 100 + idx * 180;
      return { x, y };
    }),
  [roadmap, lanes]);

  const canvasHeight = useMemo(() => (points[points.length - 1]?.y || 0) + 180, [points]);

  const routePath = useMemo(() => {
    if (!points.length) return '';
    return points.reduce((acc, point, idx) => {
      if (idx === 0) return `M ${point.x} ${point.y}`;
      const prev = points[idx - 1];
      const cx = (prev.x + point.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${point.y}, ${point.x} ${point.y}`;
    }, '');
  }, [points]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const cardWidth = width * 0.78;

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.75)', 'rgba(5,7,18,0.85)', 'rgba(5,7,18,0.92)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
            <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <Text style={styles.title}>מפת הדרך שלך</Text>
              <Text style={styles.subtitle}>עקוב אחר המסלול - כל נקודה היא יום חדש במסע שלך</Text>
            </Animated.View>

            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
              <View style={styles.roadmapListContainer}>
                {roadmap.map((item, idx) => (
                  <View key={item.day} style={styles.roadmapItemWrapper}>
                    <View style={[styles.roadmapConnector, { backgroundColor: item.color[0] }]} />
                    
                    <TouchableOpacity activeOpacity={0.8} style={styles.roadmapItemRow}>
                      <View style={[styles.roadmapDot, { backgroundColor: item.color[0] }]}>
                        <Text style={styles.roadmapDayText}>{item.day}</Text>
                      </View>
                      
                      <LinearGradient
                        colors={['rgba(30,41,59,0.9)', 'rgba(15,23,42,0.95)']}
                        style={styles.roadmapContent}
                      >
                        <View style={styles.roadmapHeader}>
                          <Text style={styles.roadmapTitle}>{item.title}</Text>
                          <Text style={styles.roadmapEmoji}>{item.icon}</Text>
                        </View>
                        <Text style={styles.roadmapDescription}>{item.description}</Text>
                        <View style={[styles.roadmapBar, { backgroundColor: item.color[0] }]} />
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </Animated.View>

            <View style={styles.ctaContainer}>
              <LinearGradient
                colors={['rgba(168,85,247,0.25)', 'rgba(99,102,241,0.25)']}
                style={styles.ctaGradient}
              >
                <Text style={styles.ctaTitle}>התחנה הבאה במפה</Text>
                <Text style={styles.ctaSubtitle}>גלול למטה במפה או חזור ללוח המחוונים.</Text>
                <TouchableOpacity
                  style={styles.ctaButton}
                  activeOpacity={0.85}
                  onPress={() => navigation.navigate('Dashboard')}
                >
                  <LinearGradient
                    colors={['#a855f7', '#6366f1']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.ctaButtonGradient}
                  >
                    <Ionicons name="compass" size={18} color="#ffffff" />
                    <Text style={styles.ctaButtonText}>חזרה ללוח מחוונים</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </ScrollView>

          <View style={styles.navBar}>
            <LinearGradient
              colors={['rgba(30,41,59,0.98)', 'rgba(15,23,42,0.98)']}
              style={styles.navGradient}
            >
              <TouchableOpacity style={styles.navItem} onPress={() => {
                setActiveTab('settings');
                navigation.navigate('Settings');
              }}>
                <View style={[styles.iconContainer, activeTab === 'settings' && styles.activeIconContainer]}>
                  <Ionicons 
                    name={activeTab === 'settings' ? 'settings' : 'settings-outline'} 
                    size={26} 
                    color={activeTab === 'settings' ? '#a855f7' : '#94a3b8'} 
                  />
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('map')}>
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

              <TouchableOpacity style={styles.navItem} onPress={() => {
                setActiveTab('community');
                navigation.navigate('Community');
              }}>
                <View style={[styles.iconContainer, activeTab === 'community' && styles.activeIconContainer]}>
                  <Ionicons 
                    name={activeTab === 'community' ? 'people' : 'people-outline'} 
                    size={26} 
                    color={activeTab === 'community' ? '#a855f7' : '#94a3b8'} 
                  />
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.navItem} onPress={() => {
                setActiveTab('progress');
                navigation.navigate('Progress');
              }}>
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
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1 },
  safe: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 12, gap: 8 },
  title: { color: '#ffffff', fontFamily: 'Inter_700Bold', fontSize: 26, textAlign: 'center', writingDirection: 'rtl' },
  subtitle: { color: '#cbd5e1', fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center', writingDirection: 'rtl' },
  legendRow: { flexDirection: 'row-reverse', justifyContent: 'center', gap: 16, marginTop: 6 },
  legendItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  legendDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#a855f7' },
  legendLine: { width: 32, height: 4, borderRadius: 2, backgroundColor: '#22c55e' },
  legendText: { color: '#cbd5e1', fontFamily: 'Inter_600SemiBold', fontSize: 12, writingDirection: 'rtl' },
  
  roadmapListContainer: {
    paddingHorizontal: 12,
    paddingVertical: 20,
    paddingBottom: 100,
  },
  roadmapItemWrapper: {
    marginBottom: 0,
    position: 'relative',
  },
  roadmapConnector: {
    position: 'absolute',
    left: 41,
    top: 64,
    width: 6,
    height: 56,
    borderRadius: 3,
    opacity: 0.9,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  roadmapItemRow: {
    flexDirection: 'row-reverse',
    alignItems: 'stretch',
    gap: 12,
  },
  roadmapDot: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 12,
  },
  roadmapDayText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
  },
  roadmapContent: {
    flex: 1,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(168,85,247,0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
    minHeight: 120,
  },
  roadmapHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  roadmapTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
    writingDirection: 'rtl',
    flex: 1,
    marginRight: 8,
    lineHeight: 24,
  },
  roadmapEmoji: {
    fontSize: 32,
  },
  roadmapDescription: {
    color: '#cbd5e1',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 21,
    writingDirection: 'rtl',
    marginBottom: 12,
  },
  roadmapBar: {
    height: 4,
    borderRadius: 2,
    width: '100%',
  },
  
  mapCanvas: {
    position: 'relative',
    marginTop: 20,
    paddingHorizontal: 0,
    paddingBottom: 60,
  },
  nodeDot: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 12,
  },
  nodeDotGradient: {
    flex: 1,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  nodeDotText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
  },
  nodeCard: {
    position: 'absolute',
    width: 200,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  cardGradient: {
    padding: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(168,85,247,0.4)',
  },
  cardTop: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardEmoji: {
    fontSize: 32,
  },
  phaseDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  cardTitle: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    marginBottom: 6,
    writingDirection: 'rtl',
    lineHeight: 22,
  },
  cardDesc: {
    color: '#cbd5e1',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 20,
    writingDirection: 'rtl',
  },
  connector: {
    position: 'absolute',
  },
  ctaContainer: { paddingHorizontal: 20, paddingVertical: 30 },
  ctaGradient: { padding: 24, borderRadius: 20, gap: 12, borderWidth: 1, borderColor: 'rgba(168,85,247,0.3)' },
  ctaTitle: { color: '#ffffff', fontFamily: 'Inter_700Bold', fontSize: 22, textAlign: 'center', writingDirection: 'rtl' },
  ctaSubtitle: { color: '#cbd5e1', fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 22, textAlign: 'center', writingDirection: 'rtl' },
  ctaButton: { borderRadius: 16, overflow: 'hidden', alignSelf: 'center', minWidth: 220, shadowColor: '#a855f7', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 },
  ctaButtonGradient: { paddingVertical: 14, paddingHorizontal: 24, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 10 },
  ctaButtonText: { color: '#ffffff', fontFamily: 'Inter_700Bold', fontSize: 16, writingDirection: 'rtl' },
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
