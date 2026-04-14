import { View, StyleSheet, Image, TouchableOpacity } from 'react-native'
import Text from '@/components/CustomText';

import React from 'react'
import { Calendar as CalendarIcon } from 'lucide-react-native'

interface UpcomingCardProps {
  title: string;
  detail?: string;
  relativeDate: string;
  imageUri?: string;
  onPress?: () => void;
}

export default function UpcomingCard({ title, detail, relativeDate, imageUri, onPress }: UpcomingCardProps) {
  return (
    <TouchableOpacity style={styles.container} activeOpacity={0.8} onPress={onPress}>
      <View style={styles.leftContainer}>
        <View style={styles.header}>
          <Text style={styles.relativeDate}>{relativeDate.toUpperCase()}</Text>
          <CalendarIcon size={20} color="#717CFF" />
        </View>
        <Text style={styles.title}>{title}</Text>
        {detail ? (
          <Text style={styles.detail}>{detail}</Text>
        ) : null}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F1F5F9', // light gray fallback dari gambar
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center'
  },
  leftContainer: {
    flex: 1
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  relativeDate: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#64748B',
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 18,
    fontWeight: '400',
    color: '#1E293B',
    marginBottom: 8,
    lineHeight: 24,
  },
  detail: {
    fontSize: 14,
    color: '#64748B',
  }
});
