import AsyncStorage from '@react-native-async-storage/async-storage'
import * as FileSystem from 'expo-file-system/legacy'
import * as ImagePicker from 'expo-image-picker'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { AlertCircle, ArrowUpRight, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Circle, Image as ImageIcon, X } from 'lucide-react-native'
import React, { useState, useEffect } from 'react'
import { Image, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { TodoItem } from './addtask'

export default function EditJadwal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // State Manajemen Form Input
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [detail, setDetail] = useState('');
  const [time, setTime] = useState('00:00');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<'High Priority' | 'Steady Pace' | 'Low Focus' | null>(null);

  // State navigasi minggu
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDateIndex, setSelectedDateIndex] = useState(0);

  // Fungsi kalkulasi dinamis dengan offset minggu
  const getWeekDays = (offsetWeeks: number) => {
    const dates = [];
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + (offsetWeeks * 7));

    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (let i = 0; i < 7; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);

      const offset = d.getTimezoneOffset();
      const localD = new Date(d.getTime() - (offset * 60 * 1000));
      const yyyymmdd = localD.toISOString().split('T')[0];

      dates.push({
        dayLabel: days[d.getDay()],
        dateNum: d.getDate(),
        fullDate: yyyymmdd,
      });
    }
    return dates;
  };

  const dynamicDates = getWeekDays(weekOffset);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const dateParts = dynamicDates[0].fullDate.split('-');
  const dateForHeader = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]));
  const currentMonthYear = `${monthNames[dateForHeader.getMonth()]} ${dateForHeader.getFullYear()}`;

  // Fetch Existing Data on Mount
  useEffect(() => {
    const fetchData = async () => {
       try {
         const stored = await AsyncStorage.getItem('todoObjects');
         if (stored) {
           const parsed: TodoItem[] = JSON.parse(stored);
           const match = parsed.find(t => t.id === id);
           
           if (match) {
              setTitle(match.title);
              setCategory(match.category || '');
              setDetail(match.detail || '');
              setTime(match.time || '00:00');
              setIntensity(match.intensity || null);
              
              let finalImgUri = match.imageUri || null;
              if (finalImgUri && FileSystem.documentDirectory) {
                 const filename = finalImgUri.split('/').pop() || '';
                 const safePath = FileSystem.documentDirectory + filename;
                 try {
                    const info = await FileSystem.getInfoAsync(safePath);
                    if (info.exists) {
                       finalImgUri = safePath;
                    }
                 } catch(e){}
              }
              setImageUri(finalImgUri);

              // Kalkulasi exact position timeline
              const localTzOffset = new Date().getTimezoneOffset();
              const today = new Date(new Date().getTime() - (localTzOffset * 60 * 1000)).toISOString().split('T')[0];
              
              const todayDate = new Date(today);
              const targetDate = new Date(match.date);
              
              // Delta in days
              const diffTime = targetDate.getTime() - todayDate.getTime();
              const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
              
              const calculatedOffset = Math.floor(diffDays / 7);
              setWeekOffset(calculatedOffset);
              
              const calculatedIndex = ((diffDays % 7) + 7) % 7;
              setSelectedDateIndex(calculatedIndex);
           }
         }
       } catch (err) { console.log(err); }
    };
    
    if (id) fetchData();
  }, [id]);

  // Fungsi ambil gambar galeri native dan amankan ke DocumentDirectory (Storage Permanen)
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      const sourceUri = result.assets[0].uri;
      const fileName = sourceUri.split('/').pop() || `img_${Date.now()}.jpg`;
      const newPath = FileSystem.documentDirectory + fileName;

      try {
        await FileSystem.copyAsync({
          from: sourceUri,
          to: newPath
        });
        setImageUri(newPath); 
      } catch (err) {
        console.log("Error preserving image: ", err);
        setImageUri(sourceUri); 
      }
    }
  };

  // Submit Logic Edit Data
  const handleEditSave = async () => {
    if (!title.trim()) return;

    const selectedDateStr = dynamicDates[selectedDateIndex].fullDate;

    try {
      const stored = await AsyncStorage.getItem('todoObjects');
      if (stored) {
         const currentTodos: TodoItem[] = JSON.parse(stored);
         const itemIndex = currentTodos.findIndex(t => t.id === id);
         
         if (itemIndex > -1) {
            currentTodos[itemIndex] = {
               ...currentTodos[itemIndex],
               title,
               category,
               detail,
               imageUri: imageUri || undefined,
               date: selectedDateStr,
               time,
               intensity
            };
            
            await AsyncStorage.setItem('todoObjects', JSON.stringify(currentTodos));
         }
      }
      router.back();
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <SafeAreaView style={{ backgroundColor: '#F8F9FA', flex: 1 }}>
      {/* HEADER NAV */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} color="#1A202C" strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={{ fontSize: 16, fontWeight: '600',  color: '#1A202C' }}>Edit Task</Text>
        <TouchableOpacity onPress={handleEditSave}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: '#5A67D8' }}>Update</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 150 }} showsVerticalScrollIndicator={false}>

        {/* TYPOGRAPHY */}
        <View style={{ marginTop: 25, marginBottom: 35 }}>
          <Text style={{ fontSize: 11, fontWeight: '600', color: '#5A67D8', letterSpacing: 1.5, marginBottom: 12, textTransform: 'uppercase' }}>Task Modification</Text>
          <Text style={{ fontSize: 40, fontWeight: '500', color: '#1A202C', lineHeight: 44, letterSpacing: -1.5 }}>Re-align your{'\n'}strategy.</Text>
        </View>

        {/* FORMS: OBJECTIVE */}
        <View style={{ marginBottom: 25 }}>
          <Text style={{ fontSize: 11, fontWeight: '600', color: '#718096', letterSpacing: 1.5, marginBottom: 10 }}>THE OBJECTIVE</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="What needs to be done?"
            placeholderTextColor="#A0AEC0"
            style={{ backgroundColor: '#F1F5F9', padding: 20, borderRadius: 16, fontSize: 16, color: '#1A202C' }}
          />
        </View>

        {/* FORMS: CATEGORY */}
        <View style={{ marginBottom: 25 }}>
          <Text style={{ fontSize: 11, fontWeight: '600', color: '#718096', letterSpacing: 1.5, marginBottom: 10 }}>CATEGORY <Text style={{ fontWeight: '600', color: '#A0AEC0', textTransform: 'none' }}>(Optional)</Text></Text>
          <TextInput
            value={category}
            onChangeText={setCategory}
            placeholder="e.g. Design, Ngoding..."
            placeholderTextColor="#A0AEC0"
            style={{ backgroundColor: '#F1F5F9', padding: 20, borderRadius: 16, fontSize: 16, color: '#1A202C' }}
          />
        </View>

        {/* FORMS: CONTEXT & DETAILS */}
        <View style={{ marginBottom: 35 }}>
          <Text style={{ fontSize: 11, fontWeight: '600', color: '#718096', letterSpacing: 1.5, marginBottom: 10 }}>CONTEXT & DETAILS <Text style={{ fontWeight: '600', color: '#A0AEC0', textTransform: 'none' }}>(Optional)</Text></Text>
          <TextInput
            value={detail}
            onChangeText={setDetail}
            placeholder="Add any specific requirements or links..."
            placeholderTextColor="#A0AEC0"
            multiline
            style={{ backgroundColor: '#F1F5F9', padding: 20, borderRadius: 16, fontSize: 15, color: '#1A202C', height: 120, textAlignVertical: 'top' }}
          />
        </View>

        {/* FORMS: IMAGE ATTACHMENT */}
        <View style={{ marginBottom: 35 }}>
          <Text style={{ fontSize: 11, fontWeight: '600', color: '#718096', letterSpacing: 1.5, marginBottom: 10 }}>ATTACHMENT <Text style={{ fontWeight: '600', color: '#A0AEC0', textTransform: 'none' }}>(Optional)</Text></Text>

          {imageUri ? (
            <View style={{ position: 'relative', alignSelf: 'flex-start' }}>
              <Image source={{ uri: imageUri }} style={{ width: 120, height: 120, borderRadius: 16 }} />
              <TouchableOpacity
                onPress={() => setImageUri(null)}
                style={{ position: 'absolute', top: -10, right: -10, backgroundColor: '#FF3B30', padding: 6, borderRadius: 15 }}
              >
                <X size={14} color="#FFF" strokeWidth={3} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={pickImage}
              style={{ backgroundColor: '#F1F5F9', padding: 25, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#CBD5E1', borderStyle: 'dashed' }}
            >
              <View style={{ backgroundColor: '#FFF', padding: 10, borderRadius: 50, marginBottom: 10 }}>
                <ImageIcon size={24} color="#5A67D8" />
              </View>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#64748B' }}>Upload Image from Gallery</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* TIMELINE / CALENDAR DINAMIS */}
        <View style={{ backgroundColor: '#FFF', borderRadius: 24, padding: 22, marginBottom: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 22 }}>
            <View style={{ backgroundColor:'#C8D8F3',padding: 8, borderRadius: 10, marginRight: 12 }}>
              <CalendarIcon size={20} color="#4A5568" />
            </View>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#4A5568', letterSpacing: 1 }}>TIMELINE</Text>
          </View>

          {/* Calendar Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25, paddingHorizontal: 15 }}>
            <TouchableOpacity onPress={() => { setWeekOffset(w => w - 1); setSelectedDateIndex(0); }} hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}>
              <Text style={{ color: '#4A5568', fontSize: 18, fontWeight: '800' }}><ChevronLeft size={20} color="#4A5568" /></Text>
            </TouchableOpacity>

            <Text style={{ fontSize: 14, fontWeight: '700', color: '#1A202C', letterSpacing: 0.5 }}>{currentMonthYear}</Text>

            <TouchableOpacity onPress={() => { setWeekOffset(w => w + 1); setSelectedDateIndex(0); }} hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}>
              <Text style={{ color: '#4A5568', fontSize: 18, fontWeight: '800' }}><ChevronRight size={20} color="#4A5568" /></Text>
            </TouchableOpacity>
          </View>

          {/* Tanggal horizontal */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {dynamicDates.map((item, index) => {
              const isActive = index === selectedDateIndex;
              return (
                <TouchableOpacity key={index} onPress={() => setSelectedDateIndex(index)} style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 12, color: isActive ? '#1A202C' : '#A0AEC0', fontWeight: '700', marginBottom: 12 }}>{item.dayLabel}</Text>
                  <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: isActive ? '#5A67D8' : 'transparent', justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ fontSize: 14, color: isActive ? '#FFF' : '#1A202C', fontWeight: isActive ? '700' : '600' }}>{item.dateNum}</Text>
                  </View>
                </TouchableOpacity>
              )
            })}
          </View>

          {/* Waktu Interaktif Input */}
          <View style={{ marginTop: 25, paddingTop: 20, borderTopWidth: 1, borderColor: '#F1F5F9', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B' }}>Time Schedule</Text>
            <TextInput
              value={time}
              onChangeText={setTime}
              placeholder="00:00"
              placeholderTextColor="#CBD5E1"
              style={{ backgroundColor: '#F8F9FA', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, fontSize: 15, fontWeight: '700', color: '#5A67D8', borderWidth: 1, borderColor: '#E2E8F0', minWidth: 100, textAlign: 'center' }}
            />
          </View>
        </View>

        {/* INTENSITY RADIO GROUP */}
        <View style={{ backgroundColor: '#FFF', borderRadius: 24, padding: 20, marginBottom: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
            <View style={{ backgroundColor: '#FFD6E8', padding: 8, borderRadius: 10, marginRight: 12 }}>
              <AlertCircle size={20} color="#D53F8C" />
            </View>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#4A5568', letterSpacing: 1 }}>INTENSITY</Text>
          </View>

          {(['High Priority', 'Steady Pace', 'Low Focus'] as const).map((level) => {
            const isActive = intensity === level;
            return (
              <TouchableOpacity
                key={level}
                onPress={() => setIntensity(prev => prev === level ? null : level)}
                style={{
                  flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 18,
                  backgroundColor: '#F8F9FA', marginBottom: 10,
                  borderWidth: 1.5,
                  borderColor: isActive ? '#5A67D8' : 'transparent'
                }}
              >
                <View style={{ marginRight: 15 }}>
                  <Circle size={22} color={isActive ? '#5A67D8' : '#A0AEC0'} fill={isActive ? '#5A67D8' : 'transparent'} strokeWidth={isActive ? 0 : 2} />
                </View>
                <Text style={{ fontSize: 15, fontWeight: isActive ? '700' : '500', color: isActive ? '#1A202C' : '#4A5568', flex: 1 }}>{level}</Text>
                {isActive && level === 'Steady Pace' && <ArrowUpRight size={20} color="#5A67D8" />}
              </TouchableOpacity>
            )
          })}
        </View>

      </ScrollView>

      {/* BOTTOM ACTION BUTTONS */}
      <View style={{ position: 'absolute', bottom: Platform.OS === 'ios' ? 30 : 20, left: 20, right: 20, flexDirection: 'row', gap: 15 }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ flex: 1, backgroundColor: '#FFF', paddingVertical: 18, borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 }}
        >
          <Text style={{ fontSize: 16, fontWeight: '700', color: '#4A5568' }}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleEditSave}
          style={{ flex: 1.5, backgroundColor: '#717CFF', paddingVertical: 18, borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#717CFF', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 5 }}
        >
          <Text style={{ fontSize: 16, fontWeight: '700', color: '#FFF' }}>Update Task</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}
