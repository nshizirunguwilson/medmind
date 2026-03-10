import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MedicationForm, MedicationColor } from '../../types/medication';
import { Colors, BorderRadius } from '../../constants/theme';

const FORM_ICONS: Record<MedicationForm, keyof typeof Ionicons.glyphMap> = {
  tablet: 'medical',
  capsule: 'ellipse',
  liquid: 'water',
  injection: 'fitness',
  inhaler: 'cloud',
  topical: 'hand-left',
  drops: 'water-outline',
  patch: 'bandage',
  other: 'add-circle',
};

interface MedicationIconProps {
  form: MedicationForm;
  color: MedicationColor;
  size?: number;
}

export function MedicationIcon({ form, color, size = 40 }: MedicationIconProps) {
  const bgColor = Colors.pill[color] || Colors.pill.blue;
  const iconName = FORM_ICONS[form] || 'medical';

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 4,
          backgroundColor: bgColor + '20',
        },
      ]}
    >
      <Ionicons name={iconName} size={size * 0.5} color={bgColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
