import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, I18nManager, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

// Try to use expo-blur but fall back gracefully if missing (keeps bundler safe)
let BlurView;
try {
  // eslint-disable-next-line global-require
  BlurView = require('expo-blur').BlurView;
} catch (e) {
  BlurView = null;
}

// safe dayjs require with tiny fallback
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

// Hebrew short labels for weekdays - Sunday..Saturday
const HEBREW = ['א','ב','ג','ד','ה','ו','ש'];

export default function WeeklyHeader({ userId }) {
  const [days, setDays] = useState([]); // { date, is_clean, isToday }
  const mountedRef = useRef(true);
  const realtimeRef = useRef(null);
  const pollRef = useRef(null);

  const buildEmptyWeek = () => Array.from({ length: 7 }).map((_, i) => {
    const d = dayjs().subtract(6 - i, 'day');
    return { date: d.format('YYYY-MM-DD'), is_clean: false, isToday: d.isSame(dayjs(), 'day') };
  });

  const normalize = (rows) => {
    const map = {};
    (rows || []).forEach((r) => {
      try {
        const key = dayjs(r.date).format('YYYY-MM-DD');
        map[key] = !!r.is_clean;
      } catch (e) {}
    });
    const out = buildEmptyWeek().map((d) => ({ ...d, is_clean: map[d.date] ?? false }));
    return out;
  };

  const fetchWeek = async () => {
    try {
      const start = dayjs().subtract(6, 'day').format('YYYY-MM-DD');
      const { data, error } = await supabase
        .from('clean_days')
        .select('date,is_clean')
        .gte('date', start)
        .order('date', { ascending: true });
      if (error) throw error;
      if (!mountedRef.current) return;
      setDays(normalize(data));
    } catch (e) {
      if (!mountedRef.current) return;
      setDays(buildEmptyWeek());
      // eslint-disable-next-line no-console
      console.warn('WeeklyHeader fetch error', e?.message || e);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchWeek();

    // try realtime subscription (supports both v1 and v2 clients)
    try {
      if (supabase && typeof supabase.channel === 'function') {
        // supabase-js v2
        const channel = supabase.channel('public:clean_days');
        channel.on('postgres_changes', { event: '*', schema: 'public', table: 'clean_days' }, () => {
          fetchWeek();
        });
        channel.subscribe();
        realtimeRef.current = channel;
      } else if (supabase && typeof supabase.from === 'function') {
        // older API
        const sub = supabase.from('clean_days').on('*', () => fetchWeek()).subscribe();
        realtimeRef.current = sub;
      }
    } catch (e) {
      realtimeRef.current = null;
    }

    // polling fallback for environments without realtime
    pollRef.current = setInterval(fetchWeek, 30 * 1000);

    return () => {
      mountedRef.current = false;
      if (pollRef.current) clearInterval(pollRef.current);
      try {
        if (realtimeRef.current && typeof realtimeRef.current.unsubscribe === 'function') {
          realtimeRef.current.unsubscribe();
        }
      } catch (e) {}
    };
  }, [userId]);

  // Render
  const rtl = I18nManager.isRTL;

  const CIRCLE = 14;

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      {BlurView ? (
        <BlurView intensity={20} tint="dark" style={styles.glass}>
          <View style={styles.inner}>
            <View style={[styles.row, rtl ? styles.rowRtl : null]}>
              {days.map((d) => (
                <View key={d.date} style={styles.cell} accessibilityRole="button" accessible accessibilityLabel={`יום ${d.date} ${d.is_clean ? 'נקי' : 'לא נקי'}`}>
                  <View style={[styles.circleWrap, { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2 }]}>
                    {d.is_clean ? (
                      <LinearGradient colors={["#8A80FF", "#7C3AED"]} style={styles.circleFilled}>
                        <View style={styles.circleInner} />
                      </LinearGradient>
                    ) : (
                      <View style={styles.circleOutline} />
                    )}
                    {d.isToday ? <View style={styles.todayRing} /> : null}
                  </View>
                  <Text style={[styles.label, rtl ? { writingDirection: 'rtl' } : {}]}>{HEBREW[dayjs(d.date).toDate().getDay()]}</Text>
                </View>
              ))}
            </View>
          </View>
        </BlurView>
      ) : (
        <View style={styles.glassFallback}>
          <View style={styles.inner}>
            <View style={[styles.row, rtl ? styles.rowRtl : null]}>
              {days.map((d) => (
                <View key={d.date} style={styles.cell}>
                  <View style={[styles.circleWrap, { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2 }]}>
                    {d.is_clean ? (
                      <LinearGradient colors={["#8A80FF", "#7C3AED"]} style={styles.circleFilled}>
                        <View style={styles.circleInner} />
                      </LinearGradient>
                    ) : (
                      <View style={styles.circleOutline} />
                    )}
                    {d.isToday ? <View style={styles.todayRing} /> : null}
                  </View>
                  <Text style={[styles.label, rtl ? { writingDirection: 'rtl' } : {}]}>{HEBREW[dayjs(d.date).toDate().getDay()]}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: '100%', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 },
  glass: { borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  glassFallback: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', paddingVertical: 10 },
  inner: { paddingVertical: 8, paddingHorizontal: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowRtl: { flexDirection: 'row-reverse' },
  cell: { alignItems: 'center', width: `${100 / 7}%` },
  circleWrap: { alignItems: 'center', justifyContent: 'center' },
  circleFilled: { alignItems: 'center', justifyContent: 'center', width: 14, height: 14, borderRadius: 7, shadowColor: '#8A80FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 4 },
  circleInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#8A80FF' },
  circleOutline: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.2, borderColor: 'rgba(255,255,255,0.15)', backgroundColor: 'transparent' },
  todayRing: { position: 'absolute', width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)', shadowColor: '#fff', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6 },
  label: { marginTop: 6, color: '#dbeafe', fontSize: 11, fontWeight: '300' },
});
