import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Image,
  Platform
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ArrowLeft, Key, ChevronRight, ShieldCheck, CheckCircle2, Monitor, Smartphone, Tablet, LogOut, Clock, Shield, Mail } from 'lucide-react-native'
import { router, useFocusEffect } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import React, { useState, useCallback } from 'react'
import * as FileSystem from 'expo-file-system/legacy'

export default function KeamananScreen() {
  const [user, setUser] = useState<{username?: string, email?: string, imageUri?: string} | null>(null)
  const [is2faEnabled, setIs2faEnabled] = useState(true);

  // Function to safely extract actual path for Expo Go bug fallback
  const getSafeImageUri = (uriStr?: string) => {
    if (!uriStr) return undefined;
    if (uriStr.startsWith('http')) return uriStr;
    const filename = uriStr.split('/').pop() || '';
    const baseDir = FileSystem.documentDirectory || '';
    return baseDir + filename;
  };

  useFocusEffect(
    useCallback(() => {
      const loadUser = async () => {
        try {
          const storedUser = await AsyncStorage.getItem('userProfile')
          if (storedUser) {
            const parsed = JSON.parse(storedUser);
            // Verify image physically exists
            if (parsed.imageUri && FileSystem.documentDirectory) {
               const safePath = getSafeImageUri(parsed.imageUri);
               try {
                 const info = await FileSystem.getInfoAsync(safePath as string);
                 if (info.exists) parsed.imageUri = safePath;
               } catch(e) {}
            }
            setUser(parsed)
          }
        } catch (e) {
          console.error('Failed to load user info', e)
        }
      }
      loadUser()
    }, [])
  )

  const ACCENT_COLOR = '#5A67D8'; // The main purple/indigo theme of Todolist
  const ACCENT_BG = '#EEF2FF';

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}>
            <ArrowLeft size={24} color={ACCENT_COLOR} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Task Protect</Text>
        </View>
        <TouchableOpacity activeOpacity={0.8} onPress={() => router.push('/profile')}>
          <View style={styles.avatarWrapper}>
            {user?.imageUri ? (
              <Image source={{ uri: user.imageUri }} style={styles.avatar} resizeMode="cover" />
            ) : (
              <View style={[styles.avatar, { backgroundColor: ACCENT_COLOR, alignItems: 'center', justifyContent: 'center' }]}>
                <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 16 }}>
                  {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* TITLES */}
        <View style={styles.pageTitleContainer}>
          <Text style={styles.pageTitle}>Pusat{'\n'}Keamanan</Text>
          <Text style={styles.pageSubtitle}>
            Lindungi catatan tugas dan privasi jadwal Anda{'\n'}dengan protokol keamanan tingkat{'\n'}lanjut.
          </Text>
        </View>

        {/* CARD 1: Ubah Kata Sandi */}
        <View style={styles.card}>
          <View style={[styles.iconWrapper, { backgroundColor: ACCENT_BG }]}>
            <Key size={18} color={ACCENT_COLOR} />
          </View>
          <Text style={styles.cardTitle}>Ubah Kata Sandi</Text>
          <Text style={styles.cardSubtitle}>
            Terakhir diperbarui 3 bulan yang lalu.{'\n'}Gunakan kombinasi simbol dan angka{'\n'}untuk keamanan maksimal.
          </Text>
          <TouchableOpacity style={styles.actionRow} activeOpacity={0.7}>
            <Text style={[styles.actionText, { color: ACCENT_COLOR }]}>Perbarui Sekarang</Text>
            <ChevronRight size={16} color={ACCENT_COLOR} />
          </TouchableOpacity>
        </View>

        {/* CARD 2: 2FA */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconWrapper, { backgroundColor: ACCENT_BG }]}>
              <ShieldCheck size={18} color={ACCENT_COLOR} />
            </View>
            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={() => setIs2faEnabled(!is2faEnabled)}
              style={{ width: 54, height: 32, borderRadius: 16, backgroundColor: is2faEnabled ? ACCENT_COLOR : '#E2E8F0', justifyContent: 'center', paddingHorizontal: 3 }}
            >
              <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFF', alignSelf: is2faEnabled ? 'flex-end' : 'flex-start', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 3, elevation: 3 }} />
            </TouchableOpacity>
          </View>
          <Text style={styles.cardTitle}>Otentikasi Dua Faktor{'\n'}(2FA)</Text>
          <Text style={styles.cardSubtitle}>
            Tambahkan lapisan keamanan ekstra{'\n'}pada akun Anda dengan kode verifikasi{'\n'}dari perangkat seluler.
          </Text>
          <View style={styles.statusPill}>
            <CheckCircle2 size={13} color={is2faEnabled ? ACCENT_COLOR : "#6B7280"} />
            <Text style={[styles.statusPillText, is2faEnabled && { color: '#475569' }]}>
              {is2faEnabled ? 'AKTIF: GOOGLE AUTHENTICATOR' : 'TIDAK AKTIF'}
            </Text>
          </View>
        </View>

        {/* CARD 3: Perangkat Terhubung */}
        <View style={styles.card}>
          <View style={styles.deviceCardHeader}>
            <View>
              <Text style={styles.cardTitle}>Perangkat{'\n'}Terhubung</Text>
              <Text style={[styles.cardSubtitle, { marginBottom: 0, marginTop: 4 }]}>
                Kelola perangkat yang{'\n'}memiliki akses ke jadwal{'\n'}Todolist Anda.
              </Text>
            </View>
            <TouchableOpacity style={styles.logoutAllBtn}>
              <Text style={styles.logoutAllText}>Keluar{'\n'}dari{'\n'}Semua{'\n'}Sesi</Text>
            </TouchableOpacity>
          </View>

          {/* Device 1 */}
          <View style={styles.deviceRow}>
            <View style={styles.deviceIconWrapper}>
              <Monitor size={22} color="#9CA3AF" />
            </View>
            <View style={styles.deviceContent}>
              <View style={styles.deviceNameRow}>
                <Text style={styles.deviceName}>MacBook Pro 14"</Text>
                <View style={[styles.activeBadge, { backgroundColor: ACCENT_BG }]}>
                  <Text style={[styles.activeBadgeText, { color: ACCENT_COLOR }]}>SESI INI</Text>
                </View>
              </View>
              <Text style={styles.deviceMeta}>Jakarta, Indonesia • Safari{'\n'}di macOS Sonoma</Text>
            </View>
            <LogOut size={20} color="#9CA3AF" />
          </View>

          {/* Device 2 */}
          <View style={[styles.deviceRow, { borderTopWidth: 0 }]}>
            <View style={styles.deviceIconWrapper}>
              <Smartphone size={22} color="#9CA3AF" />
            </View>
            <View style={styles.deviceContent}>
              <Text style={styles.deviceName}>iPhone 15 Pro</Text>
              <Text style={styles.deviceMeta}>Bandung, Indonesia •{'\n'}Todolist App v1.0.0</Text>
            </View>
            <LogOut size={20} color="#9CA3AF" />
          </View>

          {/* Device 3 */}
          <View style={[styles.deviceRow, { borderTopWidth: 0 }]}>
            <View style={styles.deviceIconWrapper}>
              <Tablet size={22} color="#9CA3AF" />
            </View>
            <View style={styles.deviceContent}>
              <Text style={styles.deviceName}>iPad Pro 12.9"</Text>
              <Text style={styles.deviceMeta}>Jakarta, Indonesia •{'\n'}Todolist App v1.0.0</Text>
            </View>
            <LogOut size={20} color="#9CA3AF" />
          </View>
        </View>

        {/* CARD 4: Log Aktivitas */}
        <View style={styles.smallCard}>
          <Clock size={20} color="#6B7280" />
          <Text style={styles.smallCardTitle}>Log Aktivitas</Text>
          <Text style={styles.smallCardSub}>Lihat riwayat login dan perubahan keamanan akun{'\n'}Anda.</Text>
          <Text style={[styles.smallCardAction, { color: ACCENT_COLOR }]}>LIHAT LOG</Text>
        </View>

        {/* CARD 5: Enkripsi Data */}
        <View style={styles.smallCard}>
          <Shield size={20} color="#6B7280" />
          <Text style={styles.smallCardTitle}>Enkripsi Data</Text>
          <Text style={styles.smallCardSub}>Aktifkan enkripsi end-to-end untuk jadwal sensitif{'\n'}Anda.</Text>
          <Text style={[styles.smallCardAction, { color: ACCENT_COLOR }]}>KONFIGURASI</Text>
        </View>

        {/* CARD 6: Notifikasi Login */}
        <View style={styles.smallCard}>
          <Mail size={20} color="#6B7280" />
          <Text style={styles.smallCardTitle}>Notifikasi Login</Text>
          <Text style={styles.smallCardSub}>Dapatkan peringatan instan jika ada akses{'\n'}mencurigakan.</Text>
          <Text style={[styles.smallCardAction, { color: ACCENT_COLOR }]}>ATUR NOTIFIKASI</Text>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerTitle}>Butuh Bantuan?</Text>
          <Text style={styles.footerSub}>Hubungi tim dukungan kami jika Anda menemukan{'\n'}aktivitas yang tidak sah.</Text>
          <View style={styles.footerBtns}>
            <TouchableOpacity style={styles.btnSecondary} activeOpacity={0.8}>
              <Text style={styles.btnSecondaryText}>Pusat{'\n'}Bantuan</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnPrimary, { backgroundColor: ACCENT_COLOR }]} activeOpacity={0.8}>
              <Text style={styles.btnPrimaryText}>Kontak{'\n'}Support</Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A202C',
  },
  avatarWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  pageTitleContainer: {
    marginBottom: 24,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1A202C',
    lineHeight: 38,
    marginBottom: 8,
  },
  pageSubtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A202C',
    marginBottom: 8,
    lineHeight: 24,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 16,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
    marginRight: 4,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  deviceCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  logoutAllBtn: {
    alignItems: 'center',
  },
  logoutAllText: {
    color: '#E11D48',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 14,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  deviceIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  deviceContent: {
    flex: 1,
  },
  deviceNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  deviceName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A202C',
    marginRight: 8,
    marginBottom: 4,
  },
  activeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 4,
  },
  activeBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  deviceMeta: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
  },
  smallCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  smallCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A202C',
    marginTop: 8,
    marginBottom: 4,
  },
  smallCardSub: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
    marginBottom: 12,
  },
  smallCardAction: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  footerTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1A202C',
    marginBottom: 4,
  },
  footerSub: {
    fontSize: 11,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 20,
  },
  footerBtns: {
    flexDirection: 'row',
    gap: 12,
  },
  btnSecondary: {
    backgroundColor: '#E2E8F0',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: 'center',
  },
  btnSecondaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textAlign: 'center',
  },
  btnPrimary: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: 'center',
  },
  btnPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
})