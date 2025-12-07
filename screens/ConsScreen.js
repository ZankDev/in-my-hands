import React, { useState } from 'react';
import { 
  ImageBackground,
  SafeAreaView, 
  ScrollView,
  StyleSheet, 
  Text, 
  TouchableOpacity,
  View,
  I18nManager
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const backgroundImage = require('../assets/calcbg.png');

const symptoms = {
  mental: [
    'חוסר מוטיבציה או אנרגיה לקום ולעשות',
    'ירידה בשאיפה להשיג מטרות',
    'קושי להתרכז לאורך זמן',
    'זיכרון חלש או תחושת "ערפל מוחי"',
    'חרדה כללית או תחושת אי־שקט',
  ],
  physical: [
    'עייפות ותשישות מתמשכת',
    'ירידה בחשק המיני',
    'זקפה חלשה יותר ללא גירוי פורנוגרפי',
  ],
  social: [
    'ירידה בביטחון העצמי',
    'תחושת חוסר אטרקטיביות או חוסר ערך לאהבה',
    'קשרים זוגיים לא מספקים או לא מהנים',
    'ירידה ברצון להיפגש עם אנשים',
    'תחושת בידוד או ניתוק חברתי',
  ],
  spiritual: [
    'תחושת ריחוק מהערכים או האמונה האישית שלך',
  ],
};

export default function ConsScreen({ route, navigation }) {
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const params = route.params || {};

  const toggleSymptom = (symptomId, symptomText, category) => {
    const alreadySelected = selectedSymptoms.some((item) => item.id === symptomId);

    if (alreadySelected) {
      setSelectedSymptoms(selectedSymptoms.filter((item) => item.id !== symptomId));
      return;
    }

    setSelectedSymptoms([
      ...selectedSymptoms,
      { id: symptomId, text: symptomText, category },
    ]);
  };

  const renderCategory = (title, items, startIndex) => (
    <View style={styles.category} key={title}>
      <Text style={styles.categoryTitle}>{title}</Text>
      <View style={styles.categoryItems}>
        {items.map((symptom, index) => {
          const symptomId = `${startIndex}-${index}`;
          const isSelected = selectedSymptoms.some((item) => item.id === symptomId);
          return (
            <TouchableOpacity
              key={symptomId}
              style={[
                styles.symptomButton,
                isSelected && styles.symptomButtonSelected
              ]}
              activeOpacity={0.7}
              onPress={() => toggleSymptom(symptomId, symptom, title)}
            >
              <View style={styles.symptomContent}>
                <Text style={styles.symptomText}>{symptom}</Text>
                <View style={[
                  styles.checkbox,
                  isSelected && styles.checkboxSelected
                ]}>
                  {isSelected && (
                    <Ionicons name="checkmark" size={16} color="#ffffff" />
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.75)', 'rgba(5,7,18,0.85)', 'rgba(5,7,18,0.9)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <View style={styles.header}>
            <View style={styles.warningBox}>
              <LinearGradient
                colors={['rgba(220, 38, 38, 0.8)', 'rgba(185, 28, 28, 0.6)']}
                style={styles.warningGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.warningText}>
                  פורנו גורם לחפיפה מציאות שגוייה ולירידה חדה ביכולת להוקמן
                </Text>
              </LinearGradient>
            </View>
            <Text style={styles.question}>
              בחר את הסימפטומים שאתה מזהה אצלך
            </Text>
            <Text style={styles.subQuestion}>
              (אפשר לבחור יותר מתשובה אחת)
            </Text>
          </View>

          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.symptomsContainer}
            showsVerticalScrollIndicator={false}
          >
            {renderCategory('מנטליים', symptoms.mental, 0)}
            {renderCategory('פיזיים', symptoms.physical, 1)}
            {renderCategory('חברתיים', symptoms.social, 2)}
            {renderCategory('רוחניים', symptoms.spiritual, 3)}
          </ScrollView>

          <TouchableOpacity
            style={styles.continueButton}
            activeOpacity={0.9}
            onPress={() =>
              navigation.navigate('Prons', {
                ...params,
                selectedSymptoms,
              })
            }
          >
            <Text style={styles.continueButtonText}>אני רוצה לחזור לעצמי</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1 },
  safe: { 
    flex: 1, 
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  header: {
    gap: 18,
    marginBottom: 24,
  },
  warningBox: {
    backgroundColor: 'transparent',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(220, 38, 38, 0.3)',
  },
  warningGradient: {
    padding: 18,
  },
  warningText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    writingDirection: 'rtl',
  },
  question: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 19,
    textAlign: 'center',
    lineHeight: 28,
    writingDirection: 'rtl',
  },
  subQuestion: {
    color: '#94a3b8',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    textAlign: 'center',
    marginTop: -10,
    writingDirection: 'rtl',
  },
  scrollView: {
    flex: 1,
  },
  symptomsContainer: {
    gap: 24,
    paddingBottom: 20,
  },
  category: {
    gap: 14,
  },
  categoryTitle: {
    color: '#60a5fa',
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
    textAlign: 'right',
    marginBottom: 2,
    letterSpacing: 0.3,
    writingDirection: 'rtl',
  },
  categoryItems: {
    gap: 10,
  },
  symptomButton: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(148, 163, 184, 0.2)',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  symptomButtonSelected: {
    backgroundColor: 'rgba(59, 130, 246, 0.25)',
    borderColor: 'rgba(96, 165, 250, 0.6)',
    shadowColor: '#3b82f6',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  symptomContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  symptomText: {
    color: '#f1f5f9',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    flex: 1,
    textAlign: 'left',
    lineHeight: 20,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: 'rgba(148, 163, 184, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.3)',
  },
  checkboxSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#60a5fa',
    shadowColor: '#3b82f6',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  continueButton: {
    backgroundColor: '#22c55e',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#22c55e',
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  continueButtonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
    letterSpacing: 0.2,
    writingDirection: 'rtl',
  },
});
