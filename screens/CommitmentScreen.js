import React, { useState } from 'react';
import {
  Alert,
  ImageBackground,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  I18nManager,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { saveSurveySubmission } from '../lib/surveyService';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const backgroundImage = require('../assets/calcbg.png');

const goals = [
  { id: 1, text: 'להתחבר למחשבות נקיות ובריאות יותר', icon: '✨', color: ['#10b981', '#059669'] },
  { id: 2, text: 'לחזק את השליטה העצמית והבחירות היומיומיות', icon: '🎯', color: ['#3b82f6', '#2563eb'] },
  { id: 3, text: 'להרגיש צלול, מפוקס ונוכח בכל רגע', icon: '🧠', color: ['#8b5cf6', '#7c3aed'] },
  { id: 4, text: 'לבנות קשרים עמוקים ובריאים יותר עם אנשים', icon: '❤️', color: ['#ec4899', '#db2777'] },
  { id: 5, text: 'לחוות יותר שמחה, יציבות ורוגע פנימי', icon: '😊', color: ['#eab308', '#ca8a04'] },
  { id: 6, text: 'להתעורר עם יותר אנרגיה ומוטיבציה', icon: '⚡', color: ['#f97316', '#ea580c'] },
  { id: 7, text: 'לשפר את החיבור, התשוקה והאינטימיות', icon: '💖', color: ['#be185d', '#9f1239'] },
  { id: 8, text: 'להרגיש ביטחון עצמי טבעי ויציב', icon: '👤', color: ['#0891b2', '#0e7490'] },
  { id: 9, text: 'להשתחרר מהסחות דעת ולבחור בהרגלים טובים', icon: '🎯', color: ['#7c3aed', '#6d28d9'] },
  { id: 10, text: 'להגביר מודעות עצמית ולחיות במרכז השליטה שלך', icon: '🧘', color: ['#059669', '#047857'] },
  { id: 11, text: 'ליצור שגרה בריאה שמתאימה למי שאתה רוצה להיות', icon: '📅', color: ['#4f46e5', '#4338ca'] },
  { id: 12, text: 'לפתח מנטליות חיובית שמקדמת אותך קדימה', icon: '🌟', color: ['#16a34a', '#15803d'] },
  { id: 13, text: 'להרגיש קלילות מחשבתית וראש נקי', icon: '☁️', color: ['#0284c7', '#0369a1'] },
  { id: 14, text: 'להתחזק רגשית ולפתח יציבות פנימית', icon: '💪', color: ['#dc2626', '#b91c1c'] },
  { id: 15, text: 'להתקרב לגרסה הכי טובה של עצמך כל יום מחדש', icon: '🚀', color: ['#8b5cf6', '#7c3aed'] },
];

export default function CommitmentScreen({ route, navigation }) {
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  const toggleGoal = (goalId) => {
    if (selectedGoals.includes(goalId)) {
      setSelectedGoals(selectedGoals.filter(id => id !== goalId));
    } else {
      setSelectedGoals([...selectedGoals, goalId]);
    }
  };

  const handleContinue = async () => {
    if (selectedGoals.length === 0 || isSaving) return;

    const selectedSymptoms = route.params?.selectedSymptoms || [];
    const totalRate = route.params?.totalRate ?? 0;
    const percentage =
      route.params?.percentage ??
      (totalRate ? Math.round((totalRate / 40) * 100) : null);
    const goalDetails = goals
      .filter((goal) => selectedGoals.includes(goal.id))
      .map((goal) => ({ id: goal.id, text: goal.text, icon: goal.icon }));

    try {
      setIsSaving(true);

      await saveSurveySubmission({
        fullName: route.params?.fullName,
        age: route.params?.age,
        answers: route.params?.answers || [],
        totalRate,
        percentage,
        selectedSymptoms,
        selectedGoals: goalDetails,
      });

      try {
        const { setSurveyCompleted } = require('../lib/persistence');
        await setSurveyCompleted(true);
      } catch (e) {
        console.warn('setSurveyCompleted failed', e?.message || e);
      }

      try {
        const logger = require('../lib/logger');
        const { getSurveyData } = require('../lib/persistence');
        const saved = await getSurveyData();
        await logger.logEvent('survey_saved', { userId: route.params?.userId || null, success: true });
        await logger.exportMetadata({ surveyData: saved, surveyCompleted: true });
      } catch (e) {
        console.warn('logger export failed', e?.message || e);
      }

      navigation.navigate('Motivation', {
        ...route.params,
        selectedGoals: goalDetails,
        selectedSymptoms,
      });
    } catch (error) {
      console.error('handleContinue saveSurveySubmission error', error);
      Alert.alert(
        'Error saving survey',
        error?.message || 'Could not save your survey details to Supabase.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.75)', 'rgba(5,7,18,0.85)', 'rgba(5,7,18,0.92)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="chevron-forward" size={28} color="#ffffff" />
            </TouchableOpacity>
            <Text style={styles.title}>בחר את המטרות שלך</Text>
          </View>

          <Text style={styles.subtitle}>
            בחר את המטרות שאתה רוצה לעקוב אחריהן במהלך המסע שלך
          </Text>

          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.goalsContainer}
            showsVerticalScrollIndicator={false}
          >
            {goals.map((goal) => {
              const isSelected = selectedGoals.includes(goal.id);
              return (
                <TouchableOpacity
                  key={goal.id}
                  style={[styles.goalCard, isSelected && styles.goalCardSelected]}
                  activeOpacity={0.8}
                  onPress={() => toggleGoal(goal.id)}
                >
                  {isSelected && (
                    <LinearGradient
                      colors={goal.color}
                      style={styles.goalGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    />
                  )}
                  <View style={styles.goalContent}>
                    <View style={[styles.iconContainer, isSelected && styles.iconContainerSelected]}>
                      <Text style={styles.icon}>{goal.icon}</Text>
                    </View>
                    <Text style={[styles.goalText, isSelected && styles.goalTextSelected]}>
                      {goal.text}
                    </Text>
                    <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                      {isSelected && (
                        <Ionicons name="checkmark" size={18} color="#ffffff" />
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <TouchableOpacity
            style={[
              styles.continueButton,
              (selectedGoals.length === 0 || isSaving) && styles.continueButtonDisabled,
            ]}
            activeOpacity={0.9}
            onPress={handleContinue}
            disabled={selectedGoals.length === 0 || isSaving}
          >
            <Text style={styles.continueButtonText}>עקוב אחרי המטרות האלה</Text>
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
    paddingBottom: 20,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    flex: 1,
    textAlign: 'center',
    marginLeft: -40,
    writingDirection: 'rtl',
  },
  subtitle: {
    color: '#94a3b8',
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
    lineHeight: 22,
    writingDirection: 'rtl',
  },
  scrollView: {
    flex: 1,
  },
  goalsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  goalCard: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(148, 163, 184, 0.2)',
  },
  goalCardSelected: {
    borderColor: 'transparent',
  },
  goalGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  goalContent: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  icon: {
    fontSize: 24,
  },
  goalText: {
    flex: 1,
    color: '#e2e8f0',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'left',
  },
  goalTextSelected: {
    color: '#ffffff',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: 'rgba(148, 163, 184, 0.4)',
    backgroundColor: 'rgba(30, 41, 59, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderColor: '#ffffff',
  },
  continueButton: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    paddingVertical: 18,
    marginHorizontal: 20,
    marginTop: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  continueButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    shadowOpacity: 0.15,
  },
  continueButtonText: {
    color: '#000000',
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
    writingDirection: 'rtl',
  },
});
