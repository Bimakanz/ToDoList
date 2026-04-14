import { View, Image, ScrollView, Platform, TouchableOpacity } from 'react-native';
import Text from '@/components/CustomText';

import React, { useState, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings, CheckCircle2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { TodoItem } from '@/app/addtask';

export default function ArchiveScreen() {
  const router = useRouter();
  const [archives, setArchives] = useState<TodoItem[]>([]);
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const [username, setUsername] = useState('Kinetic Flow');

  const getArchiveData = async () => {
    try {
      const data = await AsyncStorage.getItem('archiveObjects');
      if (data) {
        setArchives(JSON.parse(data));
      }
      
      const profileData = await AsyncStorage.getItem('userProfile');
      if (profileData) {
        const parsed = JSON.parse(profileData);
        if (parsed.imageUri) setProfileImageUri(parsed.imageUri);
        if (parsed.username) setUsername(parsed.username);
      }
    } catch (e) { console.log(e); }
  };

  useFocusEffect(
    useCallback(() => {
      getArchiveData();
    }, [])
  );

  // Time calculations
  const offset = new Date().getTimezoneOffset();
  const localDateStr = (dateObj: Date) => {
    return new Date(dateObj.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
  };

  const todayStr = localDateStr(new Date());
  
  const yesterdayObj = new Date();
  yesterdayObj.setDate(yesterdayObj.getDate() - 1);
  const yesterdayStr = localDateStr(yesterdayObj);

  // Intensity Pill Color Mapper
  const getIntensityColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'high priority': return '#FFB8E0';
      case 'steady pace': return '#FFE4B5';
      case 'low focus': return '#B0E0E6';
      default: return '#E0E0E0';
    }
  }

  // Filter Arrays
  const todayArchives = archives.filter(t => t.completedAt === todayStr);
  const yesterdayArchives = archives.filter(t => t.completedAt === yesterdayStr);
  const olderArchives = archives.filter(t => t.completedAt !== todayStr && t.completedAt !== yesterdayStr);

  // Format Header Dates (e.g., Dec 14, 2023)
  const formatHeaderDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if(isNaN(d.getTime())) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  };

  // Helper Card Component
  const ArchiveCard = ({ item }: { item: TodoItem }) => (
    <TouchableOpacity 
      onPress={() => router.push({ pathname: '/detailJadwal', params: { id: item.id, isArchive: 'true' } })}
      style={{ backgroundColor: '#FFF', borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 1 }}
    >
       <CheckCircle2 color="#4C51BF" fill="#4C51BF" stroke="#FFF" size={28} style={{ marginRight: 15 }} />
       <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 20, fontWeight: '600', color: '#4A5568', marginBottom: 4, textDecorationLine: 'line-through' }}>{item.title}</Text>
          <View style={{ alignItems: 'flex-start', gap: 6 }}>
            {item.category || item.time ? (
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#A0AEC0', letterSpacing: 0.5, textTransform: 'uppercase' }}>
                 {item.category ? `${item.category} • ` : ''}{item.time}
              </Text>
            ) : null}
            {item.intensity ? (
              <View style={{ backgroundColor: getIntensityColor(item.intensity), paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                <Text style={{ fontSize: 10, fontWeight: '600', color: '#333' }}>{item.intensity.toUpperCase()}</Text>
              </View>
            ) : null}
          </View>
       </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ backgroundColor: '#F8F9FA', flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 150 }} showsVerticalScrollIndicator={false}>
        
        {/* HEADER */}
        <View style={{ justifyContent: 'space-between', flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 12 }}>
            <Image 
              source={profileImageUri ? { uri: profileImageUri } : require('@/assets/images/kirk.jpg')} 
              style={{ width: 44, height: 44, borderRadius: 22 }} 
            />
            <Text style={{ fontSize: 20, fontWeight: '700', color: '#1A202C' }}>{username}</Text>
          </View>
          <TouchableOpacity style={{ width: 50, height: 50, justifyContent: 'center', alignItems: 'flex-end' }}>
            <Settings color="#4A5568" />
          </TouchableOpacity>
        </View>

        {/* TASK HISTORY TITLE */}
        <View style={{ marginTop: 45 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#5A67D8', letterSpacing: 1.5, textTransform: 'uppercase' }}>TASK HISTORY</Text>
          <Text style={{ fontSize: 38, fontWeight: '400', color: '#1A202C', letterSpacing: -1, marginTop: 5, marginBottom: 15 }}>Completed</Text>
          
          {/* Divider Row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
             <View style={{ height: 1.5, backgroundColor: '#E2E8F0', flex: 1, marginRight: 15 }} />
             <Text style={{ fontSize: 13, color: '#718096', fontWeight: '500' }}>{archives.length} Tasks Finished</Text>
          </View>
        </View>

        {/* TODAY SECTION */}
        <View style={{ marginTop: 35 }}>
           <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: '600', color: '#1A202C' }}>Today</Text>
              <Text style={{ fontSize: 12, color: '#A0AEC0', fontWeight: '600' }}>{formatHeaderDate(todayStr)}</Text>
           </View>
           {todayArchives.length === 0 ? (
             <Text style={{ fontStyle: 'italic', color: '#CBD5E1', marginBottom: 15 }}>No tasks finished today yet.</Text>
           ) : (
             todayArchives.map(item => <ArchiveCard key={item.id} item={item} />)
           )}
        </View>

        {/* YESTERDAY SECTION */}
        {yesterdayArchives.length > 0 && (
          <View style={{ marginTop: 25 }}>
             <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 15 }}>
                <Text style={{ fontSize: 18, fontWeight: '700', color: '#1A202C' }}>Yesterday</Text>
                <Text style={{ fontSize: 12, color: '#A0AEC0', fontWeight: '600' }}>{formatHeaderDate(yesterdayStr)}</Text>
             </View>
             {yesterdayArchives.map(item => <ArchiveCard key={item.id} item={item} />)}
          </View>
        )}

        {/* OLDER ARCHIVES SECTION */}
        {olderArchives.length > 0 && (
          <View style={{ marginTop: 25 }}>
             <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 15 }}>
                <Text style={{ fontSize: 18, fontWeight: '700', color: '#1A202C' }}>Older</Text>
             </View>
             {olderArchives.map(item => <ArchiveCard key={item.id} item={item} />)}
          </View>
        )}

        {/* EFFICIENCY REPORT WIDGET */}
        <View style={{ backgroundColor: '#4E44D4', borderRadius: 24, padding: 30, marginTop: 35, shadowColor: '#5A67D8', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 8 }}>
           <Text style={{ fontSize: 11, fontWeight: '500', color: '#B2B9F4', letterSpacing: 2 }}>EFFICIENCY REPORT</Text>
           <Text style={{ fontSize: 32, fontWeight: '500', color: '#FFF', lineHeight: 38, marginTop: 15, marginBottom: 25, letterSpacing: -0.5 }}>
              You're 15% more productive than last week.
           </Text>

           <View style={{ flexDirection: 'row', gap: 15 }}>
              {/* STREAK CARD */}
              <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 16, padding: 20 }}>
                 <Text style={{ fontSize: 10, fontWeight: '500', color: '#B2B9F4', letterSpacing: 1.5, marginBottom: 5 }}>STREAK</Text>
                 <Text style={{ fontSize: 28, fontWeight: '700', color: '#FFF' }}>12</Text>
                 <Text style={{ fontSize: 16, fontWeight: '700', color: '#FFF' }}>Days</Text>
              </View>

              {/* VELOCITY CARD */}
              <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 16, padding: 20 }}>
                 <Text style={{ fontSize: 10, fontWeight: '500', color: '#B2B9F4', letterSpacing: 1.5, marginBottom: 5 }}>VELOCITY</Text>
                 <Text style={{ fontSize: 24, fontWeight: '700', color: '#FFF' }}>4.2</Text>
                 <Text style={{ fontSize: 16, fontWeight: '700', color: '#FFF' }}>Tasks/Day</Text>
              </View>
           </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
