import React from 'react';
import { Text as RNText, TextProps, StyleSheet } from 'react-native';

export default function CustomText(props: TextProps) {
  const { style, ...rest } = props;
  
  // Ambil gaya bawaan
  const flattenedStyle = StyleSheet.flatten(style || {}) as any;
  const fontWeight = flattenedStyle?.fontWeight || '400';
  const customFontFamily = flattenedStyle?.fontFamily;

  // Jika sudah ada fontFamily khusus yang didefinisikan secara manual, gunakan itu
  if (customFontFamily && customFontFamily.includes('Manrope')) {
     return <RNText style={style} {...rest} />;
  }

  // Map ketebalan font (bold, 500, 700) ke variasi font Manrope yang benar
  let fontFamily = 'Manrope_400Regular';
  
  if (fontWeight === '500') fontFamily = 'Manrope_500Medium';
  if (fontWeight === '600') fontFamily = 'Manrope_600SemiBold';
  if (fontWeight === '700' || fontWeight === 'bold') fontFamily = 'Manrope_700Bold';
  if (fontWeight === '800' || fontWeight === '900') fontFamily = 'Manrope_800ExtraBold';

  // Hapus fontWeight dari style agar tidak bentrok dengan fontFamily (di Android)
  return (
    <RNText style={[style, { fontFamily, fontWeight: undefined }]} {...rest} />
  );
}
