import { View, TouchableOpacity, StyleSheet, Image } from 'react-native'
import Text from '@/components/CustomText';

import React from 'react'
import { Clock, Circle } from 'lucide-react-native'

export interface CardHomeProps {
  title: string;
  time: string;
  intensity?: 'High Priority' | 'Steady Pace' | 'Low Focus' | string | null;
  detail?: string;
  imageUri?: string;
  onPress?: () => void;
  onComplete?: () => void;
}

export default function CardHome({ title, time, intensity, detail, imageUri, onPress, onComplete }: CardHomeProps) {
  
  // Menentukan warna background berdasar intensitas
  const getIntensityColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high priority':
        return '#FFB8E0'; // Warna pink sama seperti digambar
      case 'steady pace':
        return '#FFE4B5'; // Oranye / kuning
      case 'low focus':
        return '#B0E0E6'; // Biru muda
      default:
        return '#E0E0E0'; // Abu-abu default
    }
  }

  // Menentukan warna teks pill (hitam untuk kontras)
  const getIntensityTextColor = (level: string) => {
    return '#333'; 
  }

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      {/* Tombol bulat di kiri (Bisa untuk 'tandai selesai') */}
      <TouchableOpacity style={styles.radioContainer} onPress={onComplete}>
        <Circle color="#888" size={26} strokeWidth={2} />
      </TouchableOpacity>

      {/* Konten Utama */}
      <View style={styles.contentContainer}>
        
        {/* Label Prioritas (Opsional) */}
        {intensity ? (
          <View style={[styles.intensityPill, { backgroundColor: getIntensityColor(intensity) }]}>
            <Text style={[styles.intensityText, { color: getIntensityTextColor(intensity) }]}>
              {intensity.toUpperCase()}
            </Text>
          </View>
        ) : null}

        {/* Judul Tugas */}
        <Text style={styles.title}>{title}</Text>

        {/* Tambahan Detail Opsional (misal: "Design", "Ngoding", "Lari Pagi") */}
        {detail ? (
          <Text style={styles.detail}>{detail}</Text>
        ) : null}

        {/* Tanggal / Jam */}
        <View style={styles.timeContainer}>
          <Clock color="#888" size={14} />
          <Text style={styles.timeText}>{time}</Text>
        </View>

      </View>

    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  radioContainer: {
    marginRight: 20,
  },
  contentContainer: {
    flex: 1,
  },
  intensityPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 10,
  },
  intensityText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  detail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  timeText: {
    fontSize: 13,
    color: '#888',
    marginLeft: 6,
    fontWeight: '500',
  }
});
