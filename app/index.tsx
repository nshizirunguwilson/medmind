import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useUserState } from '@/context/UserContext';
import { Colors } from '@/constants/theme';

export default function Index() {
  const router = useRouter();
  const { user, isLoading } = useUserState();

  useEffect(() => {
    if (isLoading) return;

    if (!user || !user.onboardingCompleted) {
      router.replace('/(onboarding)/welcome');
    } else {
      router.replace('/(tabs)');
    }
  }, [user, isLoading]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.primary[500]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.neutral[0],
  },
});
