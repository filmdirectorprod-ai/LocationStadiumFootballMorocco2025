import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { can2025Colors } from '@/constants/firebase';
import { RootStackParamList } from '@/types/navigation';

type ScreenNavigationProp = StackNavigationProp<RootStackParamList, 'utransportDetails'>;
type ScreenRouteProp = RouteProp<RootStackParamList, 'utransportDetails'>;

interface Props {
  navigation: ScreenNavigationProp;
  route: ScreenRouteProp;
}

const utransportDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>utransport Details</Text>
      <Text style={styles.subtitle}>Écran de détails transport</Text>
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

export default utransportDetailsScreen;
