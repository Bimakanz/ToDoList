import { View, Image, TouchableOpacity, ScrollView, Switch } from 'react-native';
import Text from '@/components/CustomText';
import React, { useState, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pencil, User, ChevronRight, Moon, LogOut, Shield, Bell, Settings } from 'lucide-react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen() {
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [profile, setProfile] = useState({
    username: 'Alex Rivera',
    email: 'alex.rivera@smartnote.ai',
    imageUri: null as string | null
  });

  useFocusEffect(
    useCallback(() => {
      const fetchProfile = async () => {
        try {
          const data = await AsyncStorage.getItem('userProfile');
          if (data) {
             setProfile(JSON.parse(data));
          }
        } catch (error) {
          console.log(error);
        }
      };
      fetchProfile();
    }, [])
  );

  return (
    <SafeAreaView style={{ backgroundColor: '#F8F9FA', flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 25, paddingTop: 15, paddingBottom: 150 }} showsVerticalScrollIndicator={false}>
        
        {/* HEADER */}
        <View style={{ marginBottom: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <Text style={{ fontSize: 22, fontWeight: '700', color: 'black', textAlign:'center' }}>Profil Saya</Text>
          <TouchableOpacity 
            onPress={() => router.push('/settings')} 
            style={{ position: 'absolute', right: 0, top: 0, bottom: 0, justifyContent: 'center' }}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
             <Settings color="#4A5568" size={24} />
          </TouchableOpacity>
        </View>

        {/* AVATAR & INFO SECTION */}
        <View style={{ alignItems: 'center', marginBottom: 40 }}>
          {/* Avatar Container with Edit Badge */}
          <View style={{ position: 'relative', marginBottom: 15 }}>
            <Image 
              source={profile.imageUri ? { uri: profile.imageUri } : require('@/assets/images/kirk.jpg')} 
              style={{ width: 110, height: 110, borderRadius: 55, borderWidth: 3, borderColor: '#FFF' }} 
            />
            {/* Edit Badge */}
            <TouchableOpacity 
              onPress={() => router.push('/editProfile')}
              style={{ 
                position: 'absolute', bottom: 5, right: 5, 
                backgroundColor: '#4E44D4', width: 32, height: 32, 
                borderRadius: 16, justifyContent: 'center', alignItems: 'center',
                borderWidth: 2, borderColor: '#FFF'
              }}
            >
              <Pencil color="#FFF" size={14} />
            </TouchableOpacity>
          </View>

          {/* User Details */}
          <Text style={{ fontSize: 26, fontWeight: '800', color: '#2D3748', marginBottom: 5 }}>{profile.username}</Text>
          <Text style={{ fontSize: 14, color: '#718096', marginBottom: 15 }}>{profile.email}</Text>
          
          {/* Premium Tag */}
          <View style={{ backgroundColor: '#f3eefcff', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 }}>
             <Text style={{ fontSize: 11, fontWeight: '800', color: '#4E44D4', letterSpacing: 0.5 }}>PREMIUM MEMBER</Text>
          </View>
        </View>

        {/* AKUN & PREFERENSI MODULE */}
        <View style={{ backgroundColor: '#FFF', borderRadius: 20, padding: 25, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.02, shadowRadius: 10, elevation: 1 }}>
           <Text style={{ fontSize: 10, fontWeight: '800', color: '#A0AEC0', letterSpacing: 1.5, marginBottom: 20 }}>AKUN & PREFERENSI</Text>
           
           {/* Edit Profil Row */}
           <TouchableOpacity 
             onPress={() => router.push('/editProfile')}
             style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}
           >
              <View style={{ backgroundColor: '#F1F5F9', width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 }}>
                 <User color="#4E44D4" size={20} />
              </View>
              <Text style={{ flex: 1, fontSize: 16, fontWeight: '700', color: '#2D3748' }}>Edit Profil</Text>
              <ChevronRight color="#4E44D4" size={24} />
           </TouchableOpacity>

           {/* Keamanan Row */}
           <TouchableOpacity 
             onPress={() => router.push('/keamanan')}
             style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}
           >
              <View style={{ backgroundColor: '#F8F4FF', width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 }}>
                 <Shield color="#8B5CF6" size={20} />
              </View>
              <Text style={{ flex: 1, fontSize: 16, fontWeight: '700', color: '#2D3748' }}>Keamanan</Text>
              <ChevronRight color="#8B5CF6" size={24} />
           </TouchableOpacity>

           {/* Notifikasi Row */}
           <TouchableOpacity 
             style={{ flexDirection: 'row', alignItems: 'center' }}
           >
              <View style={{ backgroundColor: '#FFF0F5', width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 }}>
                 <Bell color="#E11D48" size={20} />
              </View>
              <Text style={{ flex: 1, fontSize: 16, fontWeight: '700', color: '#2D3748' }}>Notifikasi</Text>
              <ChevronRight color="#E11D48" size={24} />
           </TouchableOpacity>
        </View>

        {/* TEMA MODULE */}
        <View style={{ backgroundColor: '#FFF', borderRadius: 20, padding: 25, marginBottom: 40, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.02, shadowRadius: 10, elevation: 1 }}>
           <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ backgroundColor: '#F1F5F9', width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 }}>
                 <Moon color="#4E44D4" size={20} />
              </View>
              <View style={{ flex: 1 }}>
                 <Text style={{ fontSize: 16, fontWeight: '700', color: '#2D3748', marginBottom: 2 }}>Tema (Gelap/Terang)</Text>
                 <Text style={{ fontSize: 12, color: '#A0AEC0', fontWeight: '500' }}>
                   {isDarkMode ? 'Mode Gelap Aktif' : 'Mode Terang Aktif'}
                 </Text>
              </View>
              <Switch 
                value={isDarkMode} 
                onValueChange={setIsDarkMode} 
                trackColor={{ false: '#CBD5E1', true: '#1A73E8' }}
                thumbColor="#FFF"
              />
           </View>
        </View>

        {/* LOGOUT BUTTON */}
        <TouchableOpacity style={{ backgroundColor: '#FFEBEB', borderRadius: 16, paddingVertical: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#FFD1D1' }}>
           <LogOut color="#DC2626" size={20} style={{ marginRight: 10 }} />
           <Text style={{ fontSize: 16, fontWeight: '700', color: '#DC2626' }}>Keluar</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}
