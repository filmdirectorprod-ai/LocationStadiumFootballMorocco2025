import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { can2025Colors } from '@/constants/firebase';
import { MainTabParamList } from '@/types/navigation';

type Props = BottomTabScreenProps<MainTabParamList, 'Profile'>;

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>ProfileScreen</Text>
      <Text style={styles.subtitle}>Écran profile</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: can2025Colors.background,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
  },
});

export default ProfileScreen;
