import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, I18nManager } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
// Dynamic import of BlurView with safe fallback so bundling won't fail if expo-blur isn't installed
let BlurView;
try {
  // eslint-disable-next-line global-require
  BlurView = require('expo-blur').BlurView;
} catch (e) {
  // fallback component: plain View that preserves children/layout
  // eslint-disable-next-line react/display-name
  BlurView = ({ children, style }) => {
    return React.createElement(View, { style }, children);
  };
}

// TopStatusCard
// Props:
// - days, hours, minutes, seconds: numeric time values
// - startDate: ISO date string or timestamp
// - style: optional container style
// Usage: <TopStatusCard days={...} hours={...} minutes={...} seconds={...} startDate={...} />

export default function TopStatusCard({ days = 0, hours = 0, minutes = 0, seconds = 0, startDate = null, style }) {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.98)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 8, useNativeDriver: true }),
    ]).start();

    // Ring rotation (slow, subtle)
    Animated.loop(
      Animated.timing(rotate, { toValue: 1, duration: 12000, useNativeDriver: true })
    ).start();
  }, []);

  const pad = (n) => String(n ?? 0).padStart(2, '0');

  const fmtDate = (d) => {
    if (!d) return '--';
    const dt = typeof d === 'string' ? new Date(d) : new Date(d);
    if (Number.isNaN(dt.getTime())) return '--';
    const dd = String(dt.getDate()).padStart(2, '0');
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const yy = dt.getFullYear();
    return `${dd}.${mm}.${yy}`;
  };

  return (
    <Animated.View style={[styles.container, { opacity: fade, transform: [{ scale }] }, style]}>
      <BlurView intensity={60} tint="dark" style={styles.blur}>
        <LinearGradient
          colors={[ 'rgba(124,58,237,0.18)', 'rgba(59,130,246,0.08)' ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.ringRow} pointerEvents="none">
            <Animated.View
              style={[styles.ringWrap, { transform: [{ rotate: rotate.interpolate({ inputRange: [0,1], outputRange: ['0deg','360deg'] }) }] }]}
            >
              <LinearGradient
                colors={[ '#e9d5ff', '#c4b5fd', 'rgba(99,102,241,0.9)' ]}
                style={styles.ringOuter}
              />
              <View style={styles.ringInner} />
            </Animated.View>
          </View>

          <Text style={styles.title}>אתה נקי מפורנו כבר:</Text>

          <View style={styles.centerRow}>
            <View style={styles.daysColumn}>
              <View style={styles.daysBadge}>
                <Text style={styles.daysNumber}>{days}</Text>
              </View>
              <Text style={styles.daysLabel}>ימים</Text>
            </View>

            <View style={styles.timerColumn}>
              <View style={styles.timerBadge}>
                <Text style={styles.timerText}>{`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`}</Text>
              </View>
              <Text style={styles.timerLabel}>שעות : דקות : שניות</Text>
            </View>
          </View>

          <View style={styles.metaPill}>
            <Text style={styles.metaText}>{fmtDate(startDate)}</Text>
            <View style={styles.metaDivider} />
            <Text style={styles.metaText}>נקיות: {days}</Text>
            <View style={styles.metaDivider} />
            <Text style={styles.metaText}>שעות: {hours}</Text>
          </View>

        </LinearGradient>
      </BlurView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    borderRadius: 28,
    overflow: 'visible',
  },
  blur: {
    borderRadius: 28,
    overflow: 'hidden',
  },
  gradient: {
    paddingTop: 18,
    paddingBottom: 36,
    paddingHorizontal: 18,
    borderRadius: 28,
    backgroundColor: 'rgba(13,20,46,0.36)',
    // subtle inner light
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 30,
    elevation: 10,
  },
  ringRow: { alignItems: 'center', marginBottom: 6 },
  ringWrap: { width: 132, height: 132, alignItems: 'center', justifyContent: 'center' },
  ringOuter: {
    position: 'absolute',
    width: 132,
    height: 132,
    borderRadius: 66,
    opacity: 0.95,
  },
  ringInner: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: 'rgba(13,20,46,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)'
  },
  title: {
    color: '#e6eefc',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 6,
    writingDirection: 'rtl',
  },
  centerRow: {
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginBottom: 12,
  },
  daysColumn: { alignItems: 'center', minWidth: 120 },
  daysBadge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(124,58,237,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(124,58,237,0.18)'
  },
  daysNumber: {
    color: '#fff',
    fontSize: 64,
    fontFamily: 'Inter_700Bold',
    textShadowColor: 'rgba(124,58,237,0.9)',
    textShadowOffset: { width: 0, height: 8 },
    textShadowRadius: 28,
  },
  daysLabel: { color: '#dbeafe', marginTop: 8, fontFamily: 'Inter_600SemiBold', writingDirection: 'rtl' },
  timerColumn: { alignItems: 'center', minWidth: 140 },
  timerBadge: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: { color: '#fff', fontSize: 20, fontFamily: 'Inter_700Bold' },
  timerLabel: { color: '#c7d2fe', marginTop: 6, fontSize: 12, writingDirection: 'rtl' },
  metaPill: {
    marginTop: 6,
    marginHorizontal: 6,
    backgroundColor: 'rgba(13,20,46,0.5)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(124,58,237,0.08)'
  },
  metaText: { color: '#cbd5e1', fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  metaDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.04)' },
});

