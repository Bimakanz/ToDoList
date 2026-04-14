import { Tabs } from 'expo-router';
import React from 'react';
import { View, Platform, TouchableOpacity, Dimensions } from 'react-native';
import Text from '@/components/CustomText';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { CheckSquare, Timer, Archive, User } from 'lucide-react-native';

const { width } = Dimensions.get('window');

// 💡 Menggunakan Custom TabBar untuk 100% Kompatibilitas Android & iOS tanpa celah Clipping
function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={{
      position: 'absolute',
      bottom: 0,
      flexDirection: 'row',
      backgroundColor: '#FCFCFF',
      // Supaya sudut tidak glitch hitam di Android, kita beri elevation pada pembungkus luar
      borderTopEndRadius: 30,
      borderTopStartRadius: 30,
      height: Platform.OS === 'ios' ? 100 : 80,
      width: width,
      justifyContent: 'space-around',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingBottom: Platform.OS === 'ios' ? 25 : 5, 
      elevation: 25, 
      shadowColor: '#5A67D8',
      shadowOffset: { width: 0, height: -5 },
      shadowOpacity: 0.05,
      shadowRadius: 15,
    }}>
      {state.routes.map((route, index) => {
        // Exclude hidden tabs
        if (route.name === 'explore') return null;

        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        // Pemetaan Ikon dan Label secara dinamis
        let IconComponent = CheckSquare;
        let label = 'TASKS';
        
        switch (route.name) {
          case 'index':
            IconComponent = CheckSquare;
            label = 'TASKS';
            break;
          case 'focus':
            IconComponent = Timer;
            label = 'FOCUS';
            break;
          case 'archive':
            IconComponent = Archive;
            label = 'ARCHIVE';
            break;
          case 'profile':
            IconComponent = User;
            label = 'PROFILE';
            break;
        }

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            onPress={onPress}
            activeOpacity={0.7}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            {/* Animasi Pill saat Focused / Aktif */}
            <View style={{
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isFocused ? '#EDE9FE' : 'transparent',
              paddingVertical: 8,
              paddingHorizontal: 18,
              borderRadius: 20,
              overflow: 'hidden',
            }}>
               <IconComponent size={22} color={isFocused ? '#5A67D8' : '#8E919D'} strokeWidth={isFocused ? 2.5 : 2} />
               <Text style={{
                  color: isFocused ? '#5A67D8' : '#8E919D',
                  fontSize: 10,
                  fontWeight: isFocused ? '800' : '600',
                  marginTop: 5,
                  letterSpacing: 0.5
               }}>
                  {label}
               </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs 
      tabBar={(props) => <CustomTabBar {...props} />} 
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="focus" />
      <Tabs.Screen name="archive" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
