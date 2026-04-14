import { View, StyleSheet, TouchableOpacity, ScrollView, Image, ActivityIndicator, Modal, TextInput, KeyboardAvoidingView, Platform } from 'react-native'
import Text from '@/components/CustomText';

import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ArrowLeft, Pencil, Calendar as CalendarIcon, Clock, CheckCircle2, Circle, Plus, Trash2, Check, ImageOff } from 'lucide-react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useLocalSearchParams, useRouter } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as FileSystem from 'expo-file-system/legacy'
import { TodoItem, SubTask } from '@/app/addtask'

export default function DetailJadwal() {
  const { id, isArchive } = useLocalSearchParams<{ id: string, isArchive?: string }>();
  const router = useRouter();

  const [item, setItem] = useState<TodoItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  
  // Subtasks State and Modal
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [isModalVisible, setModalVisible] = useState(false);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  // Delete Confirmation Modal
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const storageKey = isArchive === 'true' ? 'archiveObjects' : 'todoObjects';
      const data = await AsyncStorage.getItem(storageKey);
      
      if (data) {
        const parsed: TodoItem[] = JSON.parse(data);
        const match = parsed.find(t => t.id === id);
        if (match) {
          // Resolve Sandbox Path changes safely
          if (match.imageUri && FileSystem.documentDirectory) {
             const filename = match.imageUri.split('/').pop() || '';
             const safePath = FileSystem.documentDirectory + filename;
             try {
                const info = await FileSystem.getInfoAsync(safePath);
                if (info.exists) {
                   match.imageUri = safePath;
                }
             } catch(e) {}
          }

          setItem(match);
          setSubtasks(match.subtasks || []);
        }
      }
    } catch(e) { console.log(e); }
    setLoading(false);
  };

  const saveSubtasks = async (newSubtasks: SubTask[]) => {
    setSubtasks(newSubtasks);
    if (!item) return;
    try {
       const data = await AsyncStorage.getItem('todoObjects');
       if (data) {
          const parsed: TodoItem[] = JSON.parse(data);
          const index = parsed.findIndex(t => t.id === id);
          if (index > -1) {
             parsed[index].subtasks = newSubtasks;
             await AsyncStorage.setItem('todoObjects', JSON.stringify(parsed));
          }
       }
    } catch(e) {}
  };

  const toggleSubtask = (taskId: string) => {
    const updated = subtasks.map(t => t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t);
    saveSubtasks(updated);
  };

  const addSubtask = () => {
    if(!newSubtaskText.trim()) return;
    const newTask: SubTask = { id: Date.now().toString(), title: newSubtaskText, isCompleted: false };
    saveSubtasks([...subtasks, newTask]);
    setNewSubtaskText('');
    setModalVisible(false);
  };

  const handleCompleteOrDelete = async () => {
    try {
      const data = await AsyncStorage.getItem('todoObjects');
      if (data) {
        let parsed: TodoItem[] = JSON.parse(data);
        
        // 1. Amankan data ke arsip
        const targetTodo = parsed.find(t => t.id === id);
        if (targetTodo) {
           const offset = new Date().getTimezoneOffset();
           targetTodo.completedAt = new Date(Date.now() - (offset * 60 * 1000)).toISOString().split('T')[0];
           
           const rawArchive = await AsyncStorage.getItem('archiveObjects');
           const archives: TodoItem[] = rawArchive ? JSON.parse(rawArchive) : [];
           archives.push(targetTodo);
           await AsyncStorage.setItem('archiveObjects', JSON.stringify(archives));
        }

        // 2. Bersihkan dari data aktif
        parsed = parsed.filter(t => t.id !== id);
        await AsyncStorage.setItem('todoObjects', JSON.stringify(parsed));
      }
    } catch (e) {}
    router.back();
  };

  const handleDeleteAction = async () => {
    try {
      const data = await AsyncStorage.getItem('todoObjects');
      if (data) {
        let parsed: TodoItem[] = JSON.parse(data);
        // Hapus murni tanpa arsip
        parsed = parsed.filter(t => t.id !== id);
        await AsyncStorage.setItem('todoObjects', JSON.stringify(parsed));
      }
    } catch (e) {}
    setDeleteModalVisible(false);
    router.back();
  };

  if (loading) {
     return <SafeAreaView style={{flex: 1, backgroundColor: '#FDFDFD', justifyContent:'center', alignItems:'center'}}><ActivityIndicator size="large" color="#5A67D8"/></SafeAreaView>;
  }

  if (!item) {
     return <SafeAreaView style={{flex: 1, backgroundColor: '#FDFDFD', justifyContent:'center', alignItems:'center'}}><Text style={{color: '#64748B'}}>Task not found.</Text></SafeAreaView>;
  }

  // Pill Color Helpers
  const getIntensityColor = (level: string) => {
     switch (level?.toLowerCase()) {
       case 'high priority': return '#FFB8E0';
       case 'steady pace': return '#FFE4B5';
       case 'low focus': return '#B0E0E6';
       default: return '#E0E0E0';
     }
  }

  // Format Tanggal (YYYY-MM-DD -> DD MMMM YYYY)
  const formatReadableDate = (dateString: string) => {
     if (!dateString || !dateString.includes('-')) return dateString;
     const [year, month, day] = dateString.split('-');
     const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
     const monthName = months[parseInt(month, 10) - 1];
     return `${parseInt(day, 10)} ${monthName} ${year}`;
  }

  return (
    <SafeAreaView style={{ backgroundColor: '#FDFDFD', flex: 1 }}>
      {/* HEADER */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15 }}>
         <TouchableOpacity onPress={() => router.back()} hitSlop={{top:15, bottom:15, left:15, right:15}}>
            <ArrowLeft color="#333" size={24} />
         </TouchableOpacity>
         <Text style={{ fontSize: 16, fontWeight: '700', color: '#1A202C' }}>{item.category || 'Schedule Details'}</Text>
         {isArchive !== 'true' ? (
           <TouchableOpacity 
              onPress={() => router.push({ pathname: '/editJadwal', params: { id: item.id } })}
              hitSlop={{top:15, bottom:15, left:15, right:15}}
           >
              <Pencil color="#64748B" size={20} />
           </TouchableOpacity>
         ) : <View style={{ width: 24 }} />}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
         
         {/* PILLS */}
         <View style={{ flexDirection: 'row', gap: 10, marginTop: 15, marginBottom: 15 }}>
            {item.intensity ? (
              <View style={{ backgroundColor: getIntensityColor(item.intensity), paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                <Text style={{ fontSize: 9, fontWeight: '500', letterSpacing: 0.5, color: '#1A202C' }}>{item.intensity.toUpperCase()}</Text>
              </View>
            ) : null}
            {item.category ? (
              <View style={{ backgroundColor: '#D4E2FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                <Text style={{ fontSize: 9, fontWeight: '500', letterSpacing: 0.5, color: '#3A57E8' }}>{item.category.toUpperCase()}</Text>
              </View>
            ) : null}
         </View>

         {/* TITLE */}
         <Text style={{ fontSize: 32, fontWeight: '500', color: '#1E293B', lineHeight: 38, marginBottom: 20 }}>
            {item.title}
         </Text>

         {/* TIME META */}
         <View style={{ flexDirection: 'row', gap: 20, marginBottom: 30 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
               <CalendarIcon size={16} color="#5A67D8" />
               <Text style={{ fontSize: 13, color: '#64748B', fontWeight: '600' }}>{formatReadableDate(item.date)}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
               <Clock size={16} color="#5A67D8" />
               <Text style={{ fontSize: 13, color: '#64748B', fontWeight: '600' }}>{item.time}</Text>
            </View>
         </View>

         {/* PROJECT SCOPE */}
         <Text style={{ fontSize: 11, fontWeight: '700', color: '#94A3B8', letterSpacing: 1.5, marginBottom: 15 }}>PROJECT SCOPE</Text>
         <Text style={{ fontSize: 15, color: '#475569', lineHeight: 24, marginBottom: 25 }}>
            {item.detail || "No additional context provided."}
         </Text>

         {/* IMAGE */}
         {item.imageUri && !imageError && (
            <Image 
              source={{ uri: item.imageUri }} 
              style={{ width: '100%', height: 280, borderRadius: 24, marginBottom: 30, backgroundColor: '#E2E8F0' }} 
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
         )}
         {item.imageUri && imageError && (
            <View style={{ width: '100%', height: 280, borderRadius: 24, marginBottom: 30, backgroundColor: '#F8F9FA', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#E2E8F0', borderStyle: 'dashed' }}>
               <ImageOff size={48} color="#A0AEC0" style={{ marginBottom: 15 }} />
               <Text style={{ fontSize: 16, fontWeight: '700', color: '#718096' }}>Gambar Gagal Dimuat</Text>
               <Text style={{ fontSize: 13, color: '#A0AEC0', marginTop: 5, textAlign: 'center', paddingHorizontal: 40 }}>Sistem tidak dapat menemukan file gambar ini. Kemungkinan telah dihapus dari memori perangkat Anda.</Text>
            </View>
         )}

         {/* EXECUTION ROADMAP */}
         <Text style={{ fontSize: 11, fontWeight: '700', color: '#94A3B8', letterSpacing: 1.5, marginBottom: 15 }}>EXECUTION ROADMAP</Text>
         
         <View style={{ backgroundColor: '#F8F9FA', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 5, marginBottom: 15 }}>
            {subtasks.length === 0 && (
               <Text style={{ color: '#A0AEC0', paddingVertical: 15, fontStyle: 'italic', textAlign: 'center' }}>No subtasks added yet.</Text>
            )}
            {subtasks.map((sub, index) => (
               <View key={sub.id} style={{ 
                 flexDirection: 'row', alignItems: 'center', 
                 paddingVertical: 15, 
                 borderBottomWidth: index === subtasks.length - 1 ? 0 : 1, 
                 borderBottomColor: '#E2E8F0' 
               }}>
                  <TouchableOpacity onPress={() => toggleSubtask(sub.id)} style={{ marginRight: 15 }}>
                     {sub.isCompleted ? (
                        <CheckCircle2 color="#717CFF" size={24} />
                     ) : (
                        <Circle color="#94A3B8" size={24} />
                     )}
                  </TouchableOpacity>
                  <Text style={{ 
                    flex: 1, fontSize: 15, fontWeight: '500', 
                    color: sub.isCompleted ? '#94A3B8' : '#1E293B',
                    textDecorationLine: sub.isCompleted ? 'line-through' : 'none'
                  }}>
                     {sub.title}
                  </Text>
               </View>
            ))}
         </View>

          {/* ADD SUBTASK BUTTON */}
          {isArchive !== 'true' && (
             <TouchableOpacity 
               onPress={() => setModalVisible(true)}
               style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, alignSelf: 'flex-start' }}
             >
                <Plus size={18} color="#717CFF" strokeWidth={3} />
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#717CFF' }}>Add Subtask</Text>
             </TouchableOpacity>
          )}

       </ScrollView>

      {/* FIXED BOTTOM ACTIONS */}
      {isArchive !== 'true' && (
         <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: 25, paddingTop: 15, flexDirection: 'row', gap: 15, }}>
            <TouchableOpacity 
              onPress={handleCompleteOrDelete}
              style={{ flex: 1}}
            >
               <LinearGradient
                  colors={['#8B5CF6', '#6a31bfff']}
                  start={{ x: 1, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={{ flex: 1, borderRadius: 20, paddingVertical: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 }}
               >
                  <Check color="#FFF" size={20} strokeWidth={3} />
                  <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '600' }}>Mark as Complete</Text>
               </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => setDeleteModalVisible(true)}
              style={{ width: 62, height: 62, backgroundColor: '#FFF', borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: '#FFE4E6', shadowColor: '#E11D48', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 2 }}
            >
               <Trash2 color="#E11D48" size={22} />
            </TouchableOpacity>
         </View>
      )}

      {/* SUBTASK MODAL */}
      <Modal visible={isModalVisible} animationType="fade" transparent={true}>
         <KeyboardAvoidingView 
           behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
           style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.5)' }}
         >
            <View style={{ backgroundColor: '#FFF', borderRadius: 24, padding: 25 }}>
               <Text style={{ fontSize: 18, fontWeight: '700', color: '#1A202C', marginBottom: 15 }}>New Subtask</Text>
               <TextInput 
                  value={newSubtaskText}
                  onChangeText={setNewSubtaskText}
                  placeholder="e.g., Audit design tokens..."
                  style={{ backgroundColor: '#F1F5F9', borderRadius: 16, padding: 15, fontSize: 16, marginBottom: 20, color: '#1A202C' }}
                  autoFocus
               />
               <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
                  <TouchableOpacity onPress={() => { setModalVisible(false); setNewSubtaskText(''); }} style={{ padding: 15 }}>
                     <Text style={{ fontSize: 15, fontWeight: '600', color: '#64748B' }}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={addSubtask} style={{ backgroundColor: '#5A67D8', paddingHorizontal: 20, paddingVertical: 15, borderRadius: 16 }}>
                     <Text style={{ fontSize: 15, fontWeight: '600', color: '#FFF' }}>Save Subtask</Text>
                  </TouchableOpacity>
               </View>
            </View>
         </KeyboardAvoidingView>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal visible={isDeleteModalVisible} animationType="fade" transparent={true}>
         <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 25, backgroundColor: 'rgba(15, 23, 42, 0.4)' }}>
            <View style={{ backgroundColor: '#FFF', width: '100%', borderRadius: 28, padding: 30, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 }}>
               
               <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFE4E6', justifyContent: 'center', alignItems: 'center', marginBottom: 20 }}>
                  <Trash2 color="#E11D48" size={30} strokeWidth={2.5} />
               </View>

               <Text style={{ fontSize: 22, fontWeight: '800', color: '#1A202C', marginBottom: 8, textAlign: 'center' }}>Delete This Task?</Text>
               <Text style={{ fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 22, marginBottom: 30, paddingHorizontal: 10 }}>
                  Are you absolutely sure you want to permanently erase this record? This action cannot be gracefully undone.
               </Text>

               <View style={{ flexDirection: 'row', width: '100%', gap: 12 }}>
                  <TouchableOpacity 
                     onPress={() => setDeleteModalVisible(false)} 
                     style={{ flex: 1, paddingVertical: 16, borderRadius: 16, backgroundColor: '#F1F5F9', alignItems: 'center' }}
                  >
                     <Text style={{ fontSize: 15, fontWeight: '700', color: '#475569' }}>Cancel</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                     onPress={handleDeleteAction} 
                     style={{ flex: 1, paddingVertical: 16, borderRadius: 16, backgroundColor: '#E11D48', alignItems: 'center', shadowColor: '#E11D48', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}
                  >
                     <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFF' }}>Yes, Delete</Text>
                  </TouchableOpacity>
               </View>

            </View>
         </View>
      </Modal>

    </SafeAreaView>
  )
}
