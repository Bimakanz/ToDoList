import React, { useState, useEffect } from 'react';
import { View, Image, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import Text from '@/components/CustomText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Camera, User, Mail, Save } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

export default function editProfile() {
  const router = useRouter();

  const [username, setUsername] = useState('Alex Rivera');
  const [email, setEmail] = useState('alex.rivera@smartnote.ai');
  const [imageUri, setImageUri] = useState<string | null>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await AsyncStorage.getItem('userProfile');
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed.username) setUsername(parsed.username);
        if (parsed.email) setEmail(parsed.email);
        if (parsed.imageUri) setImageUri(parsed.imageUri);
      }
    } catch (e) {
      console.log(e);
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const sourceUri = result.assets[0].uri;
      const fileName = sourceUri.split('/').pop() || `avatar_${Date.now()}.jpg`;
      const newPath = FileSystem.documentDirectory + fileName;
      
      try {
        await FileSystem.copyAsync({
          from: sourceUri,
          to: newPath
        });
        setImageUri(newPath);
      } catch (err) {
        console.log("Error preserving avatar: ", err);
        setImageUri(sourceUri);
      }
    }
  };

  const handleSave = async () => {
    try {
      const profileData = {
        username,
        email,
        imageUri
      };
      await AsyncStorage.setItem('userProfile', JSON.stringify(profileData));
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  return (
    <SafeAreaView style={{ backgroundColor: '#F8F9FA', flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 25, paddingTop: 10, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
          
          {/* HEADER NAV */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
            <TouchableOpacity onPress={() => router.back()} style={{ backgroundColor: '#FFF', padding: 10, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 }}>
              <ChevronLeft size={24} color="#1A202C" />
            </TouchableOpacity>
            <Text style={{ fontSize: 18, fontWeight: '700', color: '#1A202C' }}>Edit Profil</Text>
            <View style={{ width: 44 }} /> {/* Spacer */}
          </View>

          {/* AVATAR EDIT SECTION */}
          <View style={{ alignItems: 'center', marginBottom: 50 }}>
            <View style={{ position: 'relative' }}>
              <Image 
                source={imageUri ? { uri: imageUri } : require('@/assets/images/kirk.jpg')} 
                style={{ width: 130, height: 130, borderRadius: 65, borderWidth: 4, borderColor: '#FFF' }} 
              />
              <TouchableOpacity 
                onPress={pickImage}
                style={{ 
                  position: 'absolute', bottom: 5, right: 5, 
                  backgroundColor: '#4E44D4', width: 40, height: 40, 
                  borderRadius: 20, justifyContent: 'center', alignItems: 'center',
                  borderWidth: 3, borderColor: '#FFF',
                  shadowColor: '#4E44D4', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5
                }}
              >
                <Camera color="#FFF" size={18} />
              </TouchableOpacity>
            </View>
            <Text style={{ fontSize: 13, color: '#718096', marginTop: 15, fontWeight: '600', letterSpacing: 0.5 }}>Tap The Camera Icon to Edit</Text>
          </View>

          {/* INPUT FORM */}
          <View style={{ gap: 25 }}>
             
             {/* USERNAME */}
             <View>
               <Text style={{ fontSize: 12, fontWeight: '800', color: '#718096', letterSpacing: 1.5, marginBottom: 8, textTransform: 'uppercase' }}>Nama Pengguna</Text>
               <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 16, paddingHorizontal: 18, paddingVertical: 5, borderWidth: 1, borderColor: '#E2E8F0' }}>
                  <User color="#A0AEC0" size={20} style={{ marginRight: 15 }} />
                  <TextInput 
                     value={username}
                     onChangeText={setUsername}
                     placeholder="Masukkan nama pengguna"
                     style={{ flex: 1, fontSize: 16, color: '#1A202C', fontFamily: 'Manrope_600SemiBold', height: 50 }}
                  />
               </View>
             </View>

             {/* EMAIL */}
             <View>
               <Text style={{ fontSize: 12, fontWeight: '800', color: '#718096', letterSpacing: 1.5, marginBottom: 8, textTransform: 'uppercase' }}>Email</Text>
               <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 16, paddingHorizontal: 18, paddingVertical: 5, borderWidth: 1, borderColor: '#E2E8F0' }}>
                  <Mail color="#A0AEC0" size={20} style={{ marginRight: 15 }} />
                  <TextInput 
                     value={email}
                     onChangeText={setEmail}
                     placeholder="Masukkan email baru"                     autoCapitalize="none"
                     style={{ flex: 1, fontSize: 16, color: '#1A202C', fontFamily: 'Manrope_600SemiBold', height: 50 }}
                  />
               </View>
             </View>

          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* FIXED SAVE BUTTON */}
      <View style={{ position: 'absolute', bottom: Platform.OS === 'ios' ? 30 : 20, left: 20, right: 20 }}>
         <TouchableOpacity 
           onPress={handleSave}
           style={{ backgroundColor: '#4E44D4', borderRadius: 20, paddingVertical: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: '#1A73E8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 15, elevation: 5 }}
         >
            <Save color="#FFF" size={20} style={{ marginRight: 10 }} />
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFF' }}>Simpan Profil</Text>
         </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}
