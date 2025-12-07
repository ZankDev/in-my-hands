import React, { useRef, useState } from 'react';
import { 
  Animated,
  Dimensions,
  SafeAreaView, 
  ScrollView,
  StyleSheet, 
  Text, 
  TouchableOpacity,
  View,
  I18nManager
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

I18nManager.forceRTL(true);

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const slides = [
  {
    id: 1,
    title: 'פורנו משנה את המוח',
    subtitle: 'דופמין – כימיקל ההנאה',
    description: 'כל צפייה בפורנו משחררת כמויות גבוהות של דופמין במוח – החומר שגורם לך להרגיש עונג. עם הזמן, זה משבש את מערכת התגמול הטבעית שלך ומחליש את היכולת ליהנות מדברים פשוטים.',
    bgColor: ['#dc2626', '#b91c1c'],
    videoPlaceholder: true,
  },
  {
    id: 2,
    title: 'הפגיעה בחשק המיני',
    subtitle: 'פחות משיכה אמיתית, יותר תלות במסך',
    description: 'יותר מ־50% מהאנשים הצורכים פורנו באופן קבוע מדווחים על ירידה בחשק המיני וביכולת להתרגש ממגע אמיתי – מה שמעמיק את המעגל של בידוד ותסכול.',
    bgColor: ['#dc2626', '#b91c1c'],
    videoPlaceholder: true,
  },
  {
    id: 3,
    title: 'הפורנו פוגע לך בזהות',
    subtitle: 'בריחה במקום אומץ – פחד במקום ביטחון',
    description: 'כל צפייה מחזקת את החולשה: פחות ביטחון מול נשים, יותר פחד מדחייה, פחות רצון לצאת לעולם האמיתי. הפורנו משאיר אותך מאחורי המסך – במקום להפוך לבן אדם שיודע ליזום, לדבר, למשוך ולהוביל.',
    bgColor: ['#dc2626', '#b91c1c'],
    videoPlaceholder: true,
  },
  {
    id: 4,
    title: 'הכלים שיעזרו לך להצליח',
    subtitle: 'טכניקות מוכחות ותמיכה יומיומית',
    description: 'כאן מחכים לך תרגילים, כלים ומעקב אישי שילוו אותך בכל צעד בדרך – כדי שלא תעבור את זה לבד, אלא עם שיטה שבאמת עובדת.',
    bgColor: ['#22c55e', '#16a34a'],
    videoPlaceholder: false,
  },
];

export default function PronsScreen({ route, navigation }) {
  const params = route.params || {};
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef(null);

  const handleScroll = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setCurrentIndex(index);
  };

  const goToNext = () => {
    if (currentIndex < slides.length - 1) {
      const nextIndex = currentIndex + 1;
      scrollViewRef.current?.scrollTo({ x: SCREEN_WIDTH * nextIndex, animated: true });
      setCurrentIndex(nextIndex);
    } else {
      navigation.navigate('Signature', params);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        inverted
        decelerationRate="fast"
        snapToInterval={SCREEN_WIDTH}
        snapToAlignment="center"
      >
        {slides.map((slide) => (
          <LinearGradient
            key={slide.id}
            colors={slide.bgColor}
            style={[styles.slide, { width: SCREEN_WIDTH }]}
          >
            <SafeAreaView style={styles.safe}>
              <View style={styles.content}>
                {slide.videoPlaceholder && (
                  <View style={styles.videoPlaceholder}>
                    <View style={styles.playIconContainer}>
                      <Text style={styles.playIcon}>▶</Text>
                    </View>
                    <Text style={styles.videoLabel}>Video Coming Soon</Text>
                  </View>
                )}

                <View style={styles.textContainer}>
                  <Text style={styles.title}>{slide.title}</Text>
                  {slide.subtitle && (
                    <Text style={styles.subtitle}>{slide.subtitle}</Text>
                  )}
                  <Text style={styles.description}>{slide.description}</Text>
                </View>

                <View style={styles.footer}>
                  <View style={styles.pagination}>
                    {slides.map((_, index) => (
                      <View
                        key={index}
                        style={[
                          styles.dot,
                          index === currentIndex && styles.activeDot,
                        ]}
                      />
                    ))}
                  </View>

                  <TouchableOpacity
                    style={styles.nextButton}
                    activeOpacity={0.9}
                    onPress={goToNext}
                  >
                    <Text style={styles.nextButtonText}>
                      {currentIndex === slides.length - 1 ? 'בוא נתחיל' : 'הבא'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </SafeAreaView>
          </LinearGradient>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    backgroundColor: '#000',
  },
  slide: {
    flex: 1,
  },
  safe: { 
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },
  videoPlaceholder: {
    height: 280,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 36,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  playIconContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  playIcon: {
    color: '#ffffff',
    fontSize: 40,
    marginLeft: 8,
  },
  videoLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    writingDirection: 'rtl',
  },
  textContainer: {
    gap: 16,
    paddingHorizontal: 8,
  },
  title: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 32,
    textAlign: 'center',
    lineHeight: 40,
    letterSpacing: 0.4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    writingDirection: 'rtl',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 26,
    marginTop: -6,
    writingDirection: 'rtl',
  },
  description: {
    color: 'rgba(255,255,255,0.95)',
    fontFamily: 'Inter_400Regular',
    fontSize: 17,
    textAlign: 'center',
    lineHeight: 26,
    marginTop: 6,
    paddingHorizontal: 4,
    writingDirection: 'rtl',
  },
  footer: {
    gap: 32,
    alignItems: 'center',
  },
  pagination: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  activeDot: {
    backgroundColor: '#ffffff',
    width: 36,
  },
  nextButton: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 80,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 14 },
    minWidth: 240,
    elevation: 12,
  },
  nextButtonText: {
    color: '#000000',
    fontFamily: 'Inter_700Bold',
    fontSize: 19,
    letterSpacing: 0.6,
    writingDirection: 'rtl',
  },
});
