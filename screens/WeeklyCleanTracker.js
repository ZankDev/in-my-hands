import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, I18nManager } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

// safe dayjs require with minimal fallback
let dayjs;
try {
  // eslint-disable-next-line global-require
  dayjs = require('dayjs');
} catch (e) {
  dayjs = (input) => {
    const base = input ? new Date(input) : new Date();
    return {
      toDate: () => new Date(base),
      subtract: (n, unit) => {
        if (unit === 'day') {
          const d = new Date(base);
          d.setDate(d.getDate() - n);
          return dayjs(d);
        }
        return dayjs(base);
      },
      format: (fmt) => {
        const d = new Date(base);
        const pad = (v) => String(v).padStart(2, '0');
        if (fmt === 'YYYY-MM-DD') return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        if (fmt === 'HH:mm:ss') return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        return d.toISOString();
      },
      isSame: (other, unit) => {
        const od = other && typeof other.format === 'function' ? new Date(other.toDate()) : (other instanceof Date ? other : new Date());
        if (unit === 'day') return base.getFullYear() === od.getFullYear() && base.getMonth() === od.getMonth() && base.getDate() === od.getDate();
        return false;
      },
    };
  };
}

const { supabase } = require('../lib/supabase');
let persistence = null;
try {
  // eslint-disable-next-line global-require
  persistence = require('../lib/persistence');
} catch (_) {}

export default function WeeklyCleanTracker() {
  const [days, setDays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timerHms, setTimerHms] = useState('00:00:00');
  const mounted = useRef(true);
  const tickRef = useRef(null);

  const hebrewLabels = ['א','ב','ג','ד','ה','ו','ש'];

  const fetchWeek = async () => {
    setLoading(true);
    setError(null);
    try {
      const start = dayjs().subtract(6, 'day').format('YYYY-MM-DD');
      const { data, error: err } = await supabase
        .from('clean_days')
        .select('*')
        .gte('date', start)
        .order('date', { ascending: true });

      if (err) throw err;

      const map = {};
      (data || []).forEach((r) => {
        const key = dayjs(r.date).format('YYYY-MM-DD');
        map[key] = !!r.is_clean;
      });

      const arr = Array.from({ length: 7 }).map((_, i) => {
        const d = dayjs().subtract(6 - i, 'day');
        const key = d.format('YYYY-MM-DD');
        return {
          date: key,
          is_clean: map[key] ?? false,
          dayLabel: hebrewLabels[i],
          isToday: d.isSame(dayjs(), 'day'),
        };
      });

      if (!mounted.current) return;
      setDays(arr);

      // pick baseline for timer: prefer app-wide cleanStart, else last clean day, else now
      let baseline = null;
      try {
        if (persistence && typeof persistence.getCleanStart === 'function') {
          const stored = await persistence.getCleanStart();
          if (stored) baseline = new Date(stored);
        }
      } catch (e) {}

      if (!baseline) {
        const last = arr.slice().reverse().find((x) => x.is_clean);
        if (last) baseline = new Date(last.date + 'T00:00:00');
      }
      if (!baseline) baseline = new Date();

      // clear old tick
      if (tickRef.current) clearInterval(tickRef.current);
      const update = () => {
        const now = new Date();
        let diff = Math.max(0, now - baseline);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        diff -= hours * (1000 * 60 * 60);
        const minutes = Math.floor(diff / (1000 * 60));
        diff -= minutes * (1000 * 60);
        const seconds = Math.floor(diff / 1000);
        const h = String(hours).padStart(2, '0');
        const m = String(minutes).padStart(2, '0');
        const s = String(seconds).padStart(2, '0');
        setTimerHms(`${h}:${m}:${s}`);
      };
      update();
      tickRef.current = setInterval(update, 1000);
    } catch (e) {
      if (!mounted.current) return;
      setError(e.message || String(e));
    } finally {
      if (mounted.current) setLoading(false);
    }
  };

  useEffect(() => {
    mounted.current = true;
    fetchWeek();
    const iv = setInterval(fetchWeek, 30 * 1000);
    return () => {
      mounted.current = false;
      clearInterval(iv);
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, []);

  if (loading) return (
    <View style={styles.outer}><ActivityIndicator color="#a855f7" /></View>
  );

  if (error) return (
    <View style={styles.outer}><Text style={styles.err}>שגיאה: {error}</Text></View>
  );

  const cleanDaysCount = days.filter((d) => d.is_clean).length;

  return (
    <View style={styles.outer}>
      <LinearGradient colors={["rgba(20,24,38,0.6)", "rgba(12,14,22,0.55)"]} style={styles.bar}>
        <View style={[styles.left, I18nManager.isRTL ? { alignItems: 'flex-end' } : { alignItems: 'flex-start' }]}>
          <Text style={styles.smallLabel}>שעות:דקות:שניות</Text>
          <View style={styles.timerBox}>
            <Text style={styles.timer}>{timerHms}</Text>
          </View>
        </View>

        <View style={styles.center}>
          <View style={[styles.weekRow, I18nManager.isRTL ? { flexDirection: 'row-reverse' } : {}]}>
            {days.map((d) => (
              <View key={d.date} style={styles.dayWrap}>
                <View style={[styles.dayCircle, d.is_clean ? styles.dayCircleOn : styles.dayCircleOff, d.isToday ? styles.dayToday : null]} />
                <Text style={styles.dayLabel}>{d.dayLabel}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.right}>
          <View style={styles.bigCircleWrap}>
            <LinearGradient colors={["#7c3aed", "#5b21b6"]} style={styles.bigCircle}>
              <Text style={styles.bigNumber}>{cleanDaysCount}</Text>
            </LinearGradient>
            <Text style={styles.bigLabel}>ימים</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { paddingHorizontal: 16, paddingTop: 8 },
  bar: { height: 86, borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: 'rgba(255,255,255,0.03)' },
  left: { width: 140, justifyContent: 'center' },
  smallLabel: { color: '#94a3b8', fontSize: 12, marginBottom: 6, textAlign: 'center', fontFamily: 'Inter_500Medium', letterSpacing: 0.2 },
  timerBox: { backgroundColor: 'rgba(255,255,255,0.03)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, alignSelf: 'stretch', alignItems: 'center' },
  timer: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 16, letterSpacing: -0.3 },
  center: { flex: 1, paddingHorizontal: 8 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dayWrap: { alignItems: 'center', width: 34 },
  dayCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.02)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)' },
  dayCircleOn: { backgroundColor: 'rgba(124,58,237,0.95)', borderWidth: 0 },
  dayCircleOff: { backgroundColor: 'transparent' },
  dayToday: { borderColor: '#fff', borderWidth: 1.8 },
  dayLabel: { marginTop: 6, color: '#cbd5e1', fontSize: 12, fontFamily: 'Inter_500Medium', letterSpacing: 0.2 },
  right: { width: 92, alignItems: 'center' },
  bigCircleWrap: { alignItems: 'center' },
  bigCircle: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', shadowColor: '#7c3aed', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16 },
  bigNumber: { color: '#fff', fontFamily: 'Inter_900Black', fontSize: 28, letterSpacing: -1 },
  bigLabel: { marginTop: 6, color: '#cbd5e1', fontFamily: 'Inter_500Medium', fontSize: 12, letterSpacing: 0.2 },
  err: { color: '#fca5a5', fontFamily: 'Inter_500Medium' },
});
