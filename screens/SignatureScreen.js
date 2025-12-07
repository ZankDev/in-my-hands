import React, { useRef, useState } from 'react';
import {
  ImageBackground,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Svg, Path } from 'react-native-svg';

const backgroundImage = require('../assets/calcbg.png');

export default function SignatureScreen({ route, navigation }) {
  const params = route.params || {};
  const [paths, setPaths] = useState([]);
  const [currentPath, setCurrentPath] = useState('');

  const handleTouchStart = (event) => {
    const locationX = event.nativeEvent.locationX;
    const locationY = event.nativeEvent.locationY;
    setCurrentPath(`M${locationX},${locationY}`);
  };

  const handleTouchMove = (event) => {
    const locationX = event.nativeEvent.locationX;
    const locationY = event.nativeEvent.locationY;
    setCurrentPath((prev) => `${prev} L${locationX},${locationY}`);
  };

  const handleTouchEnd = () => {
    if (currentPath) {
      setPaths([...paths, currentPath]);
      setCurrentPath('');
    }
  };

  const clearSignature = () => {
    setPaths([]);
    setCurrentPath('');
  };

  const handleComplete = () => {
    if (paths.length > 0) {
      navigation.navigate('Commitment', params);
    }
  };

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <LinearGradient
        colors={['rgba(5,7,18,0.7)', 'rgba(5,7,18,0.85)', 'rgba(5,7,18,0.9)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safe}>
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title}>חתום על ההתחייבות שלך</Text>
              <Text style={styles.subtitle}>
                עכשיו, הזמן להתחייב לעצמך.{'\n'}
                תן חתימה אישית שמסמלת את ההחלטה שלך לקחת שליטה ולהפסיק לתת לפורנו לשלוט בחיים שלך.
              </Text>
            </View>

            <View style={styles.signatureContainer}>
              <Text style={styles.signatureLabel}>צייר או חתום כאן:</Text>
              <View
                style={styles.signatureBox}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <Svg style={styles.svg}>
                  {paths.map((path, index) => (
                    <Path
                      key={index}
                      d={path}
                      stroke="#000000"
                      strokeWidth={3}
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                  {currentPath && (
                    <Path
                      d={currentPath}
                      stroke="#000000"
                      strokeWidth={3}
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </Svg>
              </View>

              <TouchableOpacity
                style={styles.clearButton}
                onPress={clearSignature}
                activeOpacity={0.8}
              >
                <Text style={styles.clearButtonText}>נקה חתימה</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.completeButton, paths.length === 0 && styles.completeButtonDisabled]}
              onPress={handleComplete}
              activeOpacity={0.9}
              disabled={paths.length === 0}
            >
              <Text style={styles.completeButtonText}>סיום</Text>
            </TouchableOpacity>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 40,
    justifyContent: 'space-between',
  },
  header: {
    gap: 16,
    alignItems: 'center',
  },
  title: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    textAlign: 'center',
    lineHeight: 36,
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
  signatureContainer: {
    gap: 16,
    flex: 1,
    justifyContent: 'center',
  },
  signatureLabel: {
    color: '#ffffff',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 17,
    textAlign: 'center',
    marginBottom: 8,
    writingDirection: 'rtl',
  },
  signatureBox: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    height: 250,
    borderWidth: 3,
    borderColor: 'rgba(148, 163, 184, 0.3)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  svg: {
    flex: 1,
  },
  clearButton: {
    alignSelf: 'center',
    backgroundColor: 'rgba(148, 163, 184, 0.2)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.3)',
  },
  clearButtonText: {
    color: '#e2e8f0',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    writingDirection: 'rtl',
  },
  completeButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  completeButtonDisabled: {
    backgroundColor: 'rgba(59, 130, 246, 0.4)',
    shadowOpacity: 0.2,
  },
  completeButtonText: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    writingDirection: 'rtl',
  },
});
