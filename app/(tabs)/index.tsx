import { View, Image, TouchableOpacity, ScrollView, Platform } from 'react-native'
import Text from '@/components/CustomText';

import React, { useState, useCallback } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Settings, Calendar as CalendarIcon, Plus } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useFocusEffect } from 'expo-router';
import CardHome from '@/components/CardHome';
import UpcomingCard from '@/components/UpcomingCard';
import { TodoItem } from '@/app/addtask'; // Import interface dari addtask

export default function index() {
  const router = useRouter();
  
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const [username, setUsername] = useState('Kinetic Flow');

  const getdataTodo = async () => {
    try {
      const data = await AsyncStorage.getItem('todoObjects');
      if (data !== null) {
        setTodos(JSON.parse(data));
      }
      
      const profileData = await AsyncStorage.getItem('userProfile');
      if (profileData) {
        const parsed = JSON.parse(profileData);
        if (parsed.imageUri) setProfileImageUri(parsed.imageUri);
        if (parsed.username) setUsername(parsed.username);
      }
    }
    catch (error) {
      console.log(error);
    }
  };

  // Gunakan useFocusEffect agar otomatis fetch baru setiap kali kembali ke halaman ini
  useFocusEffect(
    useCallback(() => {
      getdataTodo();
    }, [])
  );

  const hapusDataTodo = async (id: string) => {
    try {
      // Lakukan pencatatan ke Arsip
      const targetTodo = todos.find(t => t.id === id);
      if (targetTodo) {
         // Timestamp local (YYYY-MM-DD)
         const offset = new Date().getTimezoneOffset();
         targetTodo.completedAt = new Date(Date.now() - (offset * 60 * 1000)).toISOString().split('T')[0];
         
         const rawArchive = await AsyncStorage.getItem('archiveObjects');
         const archives: TodoItem[] = rawArchive ? JSON.parse(rawArchive) : [];
         archives.push(targetTodo);
         await AsyncStorage.setItem('archiveObjects', JSON.stringify(archives));
      }

      // Hapus dari data aktif
      const newData = todos.filter((item) => item.id !== id);
      await AsyncStorage.setItem('todoObjects', JSON.stringify(newData));
      setTodos(newData);
    } catch (error) {
      console.log(error);
    }
  }

  // Pemisahan berdasarkan YYYY-MM-DD (Kalkulasi lokal aman terhadap Timezone UTC)
  const offset = new Date().getTimezoneOffset();
  const localToday = new Date(Date.now() - (offset * 60 * 1000)).toISOString().split('T')[0];

  const todayTodos = todos.filter(t => t.date === localToday || t.date === 'Today'); // support string mockup sebelumnya jg
  const upcomingTodos = todos.filter(t => t.date !== localToday && t.date !== 'Today');

  const getRelativeDateString = (dateStr: string) => {
    if (dateStr === 'Upcoming') return 'UPCOMING';
    
    // Asign today local into UTC midnight
    const now = new Date();
    const localNow = new Date(now.getTime() - (now.getTimezoneOffset() * 60 * 1000));
    localNow.setUTCHours(0,0,0,0);
    
    // Asign target into UTC midnight
    const target = new Date(dateStr);
    target.setUTCHours(0,0,0,0);
    
    const diffTime = target.getTime() - localNow.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'TOMORROW';
    if (diffDays > 1) return `${diffDays} HARI LAGI`;
    if (diffDays < 0) return `${Math.abs(diffDays)} HARI YANG LALU`;
    
    return dateStr;
  }

  return (
    <SafeAreaView style={{ backgroundColor: '#F8F9FA', flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
        
        {/* TOP BAR / HEADER */}
        <View style={{
          justifyContent: 'space-between', flexDirection: 'row',
          alignItems: 'center'
        }}>
          <View style={{
            justifyContent: 'center',
            alignItems: 'center', flexDirection: 'row', gap: 10
          }}>
            <Image 
              source={profileImageUri ? { uri: profileImageUri } : require('@/assets/images/kirk.jpg')} 
              style={{ width: 44, height: 44, borderRadius: 22 }} 
            />
            <Text style={{fontSize: 20, fontWeight:'800', color: '#1A202C'}}>{username}</Text>
          </View>
          <TouchableOpacity style={{ width: 50, height: 50, justifyContent: 'center', alignItems: 'flex-end' }}>
            <Settings onPress={() => router.push('/settings')} color="#4A5568" />
          </TouchableOpacity>
        </View>

        {/* DAILY MOMENTUM */}
        <View style={{ marginTop: 35 }}>
          <Text style={{ fontSize: 13, color: '#718096', textTransform: 'uppercase', letterSpacing: 1.2, fontWeight: '600' }}>Daily Momentum</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
            <Text style={{ fontSize: 56, fontWeight: '800', color: '#1A202C', marginRight: 15, letterSpacing:-2}}>84%</Text>
            <View>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#5A67D8' }}>Focusing</Text>
              <Text style={{ fontSize: 13, color: '#718096', marginTop: 2 }}>{todayTodos.length} of 6 tasks done</Text>
            </View>
          </View>
        </View>

        {/* TODAY SECTION */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 45, marginBottom: 15 }}>
          <Text style={{ fontSize: 24, fontWeight: '700', color: '#1A202C' }}>Today</Text>
          <View style={{ backgroundColor: '#E2E8F0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#4A5568', letterSpacing: 0.5 }}>{todayTodos.length} TASKS</Text>
          </View>
        </View>

        {/* MAP TODAY TODO LIST MENGGUNAKAN CardHome COMPONENTS */}
        {todayTodos.map(item => (
          <CardHome 
            key={item.id}
            intensity={item.intensity as any} 
            title={item.title} 
            detail={item.category || undefined}
            imageUri={item.imageUri}
            time={item.time} 
            onPress={() => router.push({ pathname: '/detailJadwal', params: { id: item.id } })}
            onComplete={() => hapusDataTodo(item.id)} // Bisa diklik hapus lewat radio bundar
          />
        ))}

        {/* Jika belum ada data today (Fallback) */}
        {todayTodos.length === 0 && (
           <Text style={{ color: '#A0AEC0', textAlign: 'center', marginVertical: 20, fontStyle: 'italic' }}>
             No tasks for today. Tap + to add one!
           </Text>
        )}


        {/* UPCOMING SECTION */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 35, marginBottom: 15 }}>
          <Text style={{ fontSize: 24, fontWeight: '700', color: '#1A202C' }}>Upcoming</Text>
          <TouchableOpacity>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#5A67D8' }}>See all</Text>
          </TouchableOpacity>
        </View>

        {/* MAP UPCOMING TODO LIST */}
        {upcomingTodos.map(item => (
          <UpcomingCard 
            key={item.id}
            title={item.title} 
            detail={item.category || undefined}
            imageUri={item.imageUri}
            relativeDate={getRelativeDateString(item.date)}
            onPress={() => router.push({ pathname: '/detailJadwal', params: { id: item.id } })}
          />
        ))}

        {/* Fallback Static layout untuk Upcoming agar UI masih tetap persis mock jika gak ada Upcoming asli */}
        {upcomingTodos.length === 0 && (
          <UpcomingCard  
            title="Tambahkan daftar jadwal anda"  
            relativeDate="DISINI"
          />
        )}

        <View style={{ flexDirection: 'row', justifyContent:'center',marginBottom: 100 }}>
           <View style={{ backgroundColor: '#FFF', borderRadius: 20, padding: 20, flex: 1, marginLeft: 5, borderWidth: 1.5, borderColor: '#CBD5E1', borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => router.push('/addtask' as any)}>
             <View style={{width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: '#94A3B8', justifyContent: 'center', alignItems: 'center', marginLeft: 5}}>
                <Plus size={22} color="#64748B" />
             </View>
             <Text style={{ fontSize: 14, fontWeight: '600', color: '#64748B', marginTop: 12,  }}>Schedule</Text>
            </TouchableOpacity>
           </View>
        </View>

      </ScrollView>

      {/* FLOATING ACTION BUTTON (+) */}
      <TouchableOpacity 
        style={{
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? 120 : 95,
          right: 30,
          backgroundColor: '#5A67D8',
          width: 65,
          height: 65,
          borderRadius: 35,
          justifyContent: 'center',
          alignItems: 'center',
          shadowColor: '#5A67D8',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.5,
          shadowRadius: 10,
          elevation: 6
        }}
        // Pindah navigasi ke halaman addtask
        onPress={() => router.push('/addtask' as any)}
      >
        <Plus size={32} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  )
}