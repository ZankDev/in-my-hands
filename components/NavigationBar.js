import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

export default function NavigationBar({ activeTab = 'home' }) {
  const navigation = useNavigation();

  const handleNavigation = (tab, screenName) => {
    if (screenName) {
      navigation.navigate(screenName);
    }
  };

  return (
    <View style={styles.navBar}>
      <LinearGradient
        colors={['rgba(30,41,59,0.98)', 'rgba(15,23,42,0.98)']}
        style={styles.navGradient}
      >
        <TouchableOpacity 
          style={styles.navItem} 
          onPress={() => handleNavigation('settings', null)}
        >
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
          onPress={() => handleNavigation('map', null)}
        >
          <View style={[styles.iconContainer, activeTab === 'map' && styles.activeIconContainer]}>
            <Ionicons 
              name={activeTab === 'map' ? 'map' : 'map-outline'} 
              size={26} 
              color={activeTab === 'map' ? '#a855f7' : '#94a3b8'} 
            />
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem} 
          onPress={() => handleNavigation('home', 'Dashboard')}
        >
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
          onPress={() => handleNavigation('community', 'CommunityScreen')}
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
          onPress={() => handleNavigation('progress', null)}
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
  );
}

const styles = StyleSheet.create({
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
  navGradient: { 
    flexDirection: 'row', 
    paddingVertical: 12, 
    paddingHorizontal: 8, 
    paddingBottom: 20 
  },
  navItem: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  iconContainer: { 
    width: 56, 
    height: 44, 
    alignItems: 'center', 
    justifyContent: 'center', 
    borderRadius: 16 
  },
  activeIconContainer: { 
    backgroundColor: 'rgba(168,85,247,0.15)', 
    borderWidth: 1, 
    borderColor: 'rgba(168,85,247,0.3)' 
  },
});
