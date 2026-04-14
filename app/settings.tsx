import { View, Text, TouchableOpacity, ScrollView, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, Shield, ChevronRight, Palette, ArrowRight, Globe, Info, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import React from 'react';

export default function SettingsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 10, paddingBottom: 50 }} showsVerticalScrollIndicator={false}>
        
        {/* BACK BUTTON */}
        <TouchableOpacity 
           onPress={() => router.back()} 
           style={{ alignSelf: 'flex-start', marginBottom: 20, padding: 10, marginLeft: -10 }}
        >
           <ArrowLeft size={24} color="#1A202C" />
        </TouchableOpacity>

        {/* HEADER */}
        <View style={{ marginBottom: 35 }}>
          <Text style={{ fontSize: 10, fontWeight: '800', color: '#4E44D4', letterSpacing: 1.5, marginBottom: 8 }}>
            PERSONALIZE WORKSPACE
          </Text>
          <Text style={{ fontSize: 38, fontWeight: '800', color: '#1A202C', letterSpacing: -1, marginBottom: 12 }}>
            Settings
          </Text>
          <Text style={{ fontSize: 14, fontWeight: '500', color: '#64748B', lineHeight: 22 }}>
            Refine your creative environment. Manage your identity, visual preferences, and localized experience within the digital atelier.
          </Text>
        </View>

        {/* AKUN CARD */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 15, elevation: 2 }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
            <User size={20} color="#4E44D4" strokeWidth={2.5} />
          </View>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#1E293B', marginBottom: 6 }}>Akun</Text>
          <Text style={{ fontSize: 12, color: '#64748B', marginBottom: 20 }}>Manage your profile and subscription status</Text>
          
          <View style={{ marginTop: 5 }}>
            <TouchableOpacity onPress={() => router.push('/editProfile')} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 14 }}>
              <User size={16} color="#64748B" />
              <Text style={{ flex: 1, fontSize: 14, fontWeight: '700', color: '#334155', marginLeft: 12 }}>Informasi Profil</Text>
              <ChevronRight size={16} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/keamanan')} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 14, marginTop: 10 }}>
              <Shield size={16} color="#475569" />
              <Text style={{ flex: 1, fontSize: 14, fontWeight: '700', color: '#334155', marginLeft: 12 }}>Keamanan</Text>
              <ChevronRight size={16} color="#94A3B8" />
            </TouchableOpacity>
          </View>
        </View>

        {/* TAMPILAN CARD */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 15, elevation: 2 }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
            <Palette size={20} color="#4E44D4" strokeWidth={2.5} />
          </View>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#1E293B', marginBottom: 6 }}>Tampilan</Text>
          <Text style={{ fontSize: 12, color: '#64748B', marginBottom: 20 }}>Customize themes and typography</Text>
          
          <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#4E44D4', paddingVertical: 14, borderRadius: 24, marginBottom: 20, shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#FFFFFF' }}>Buka Galeri Tema</Text>
            <ArrowRight size={16} color="#FFF" style={{ marginLeft: 6 }} />
          </TouchableOpacity>

          {/* THEME PREVIEW IMAGE */}
          <View style={{ width: '100%', height: 150, borderRadius: 16, overflow: 'hidden' }}>
            <ImageBackground 
              source={require('@/assets/images/Gemini_Generated_Image_xi946cxi946cxi94.png')} 
              style={{ width: '100%', height: '100%', justifyContent: 'flex-end', padding: 12 }}
              imageStyle={{ borderRadius: 16 }}
            >
              {/* GLASSMORPHISM BOTTOM BAR */}
              <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', height: 28, borderRadius: 14, paddingHorizontal: 12, justifyContent: 'center', gap: 6 }}>
                <View style={{ width: 45, height: 4, backgroundColor: '#4E44D4', borderRadius: 2 }} />
                <View style={{ width: 30, height: 4, backgroundColor: '#CBD5E1', borderRadius: 2 }} />
              </View>
            </ImageBackground>
          </View>
        </View>

        {/* BAHASA CARD */}
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FDFDFD', borderWidth: 1.5, borderColor: '#F1F5F9', borderRadius: 20, padding: 20, marginBottom: 16 }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, marginRight: 15, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center' }}>
            <Globe size={18} color="#4E44D4" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 4 }}>Bahasa</Text>
            <Text style={{ fontSize: 12, color: '#64748B' }}>Indonesia (ID)</Text>
          </View>
          <TouchableOpacity>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#4E44D4' }}>Ubah</Text>
          </TouchableOpacity>
        </View>

        {/* TENTANG APLIKASI CARD */}
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#EAEef3', borderRadius: 20, padding: 20, marginBottom: 20 }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, marginRight: 15, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' }}>
            <Info size={18} color="#475569" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 4 }}>Tentang Aplikasi</Text>
            <Text style={{ fontSize: 12, color: '#64748B' }}>v2.4.0 • Enterprise Edition</Text>
          </View>
          <ChevronRight size={18} color="#94A3B8" />
        </View>

        {/* FOOTER */}
        <View style={{ alignItems: 'center', paddingVertical: 30 }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#CBD5E1', marginBottom: 8 }}>Todolist App</Text>
          <Text style={{ fontSize: 9, fontWeight: '800', color: '#94A3B8', letterSpacing: 1.5, marginBottom: 20 }}>DESIGNED FOR DIGITAL CRAFTSMEN</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
            <TouchableOpacity><Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B' }}>Privacy</Text></TouchableOpacity>
            <TouchableOpacity><Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B' }}>Terms</Text></TouchableOpacity>
            <TouchableOpacity><Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B' }}>Support</Text></TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
