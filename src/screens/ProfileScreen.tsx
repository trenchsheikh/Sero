import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../store/authStore';
import { useWalletStore } from '../store/walletStore';
import { SeroButton } from '../components/SeroButton';
import { GlassCard } from '../components/GlassCard';
import { TopUpModal } from '../components/TopUpModal';
import { AvatarEmoji } from '../components/AvatarEmoji';
import { colors } from '../theme/colors';

export const ProfileScreen: React.FC = ({ navigation }: any) => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const wallet = useWalletStore((state) => ({
    balance: state.balance,
  }));
  const topUp = useWalletStore((state) => state.topUp);
  const [topUpModalVisible, setTopUpModalVisible] = useState(false);

  const profile = user?.profile;
  const tags = profile?.tags || [];
  
  // Parse tags to extract data
  const ageRange = tags.find((t) => t.startsWith('age:'))?.replace('age:', '');
  const personalityTags = tags.filter((t) => t.startsWith('personality:')).map((t) => t.replace('personality:', ''));
  const budget = tags.find((t) => t.startsWith('budget:'))?.replace('budget:', '');
  const notes = tags.find((t) => t.startsWith('notes:'))?.replace('notes:', '');
  
  // Parse interests and preferences from tags
  const interests = tags
    .filter((t) => t.startsWith('interest:'))
    .map((t) => t.replace('interest:', ''))
    .join(', ');
  const preferences = tags
    .filter((t) => t.startsWith('preference:'))
    .map((t) => t.replace('preference:', ''))
    .join(', ');

  const handleLogout = () => {
    logout();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  const handleTopUp = (amount: number) => {
    topUp(amount);
  };

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <Text style={styles.title}>Profile</Text>
          <GlassCard style={styles.card}>
            <Text style={styles.label}>Username</Text>
            <Text style={styles.value}>{user?.username || 'Unknown'}</Text>
          </GlassCard>
          <SeroButton
            title="Log out"
            onPress={handleLogout}
            variant="secondary"
            style={styles.button}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>My Profile</Text>

        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          {profile.imageUri ? (
            <Image source={{ uri: profile.imageUri }} style={styles.avatarImage} />
          ) : (
            <AvatarEmoji emoji={profile.emoji || '👤'} size={80} />
          )}
          <Text style={styles.profileName}>{profile.name}</Text>
          {profile.username && (
            <Text style={styles.profileUsername}>@{profile.username}</Text>
          )}
        </View>

        {/* Profile Details */}
        <GlassCard style={styles.card}>
          <Text style={styles.sectionTitle}>About Me</Text>
          {ageRange && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Age Range</Text>
              <Text style={styles.detailValue}>{ageRange}</Text>
            </View>
          )}
          {profile.birthday && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Birthday</Text>
              <Text style={styles.detailValue}>{profile.birthday}</Text>
            </View>
          )}
          {personalityTags.length > 0 && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Personality</Text>
              <View style={styles.tagContainer}>
                {personalityTags.map((tag, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          {budget && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Typical Budget</Text>
              <Text style={styles.detailValue}>{budget}</Text>
            </View>
          )}
        </GlassCard>

        {interests && (
          <GlassCard style={styles.card}>
            <Text style={styles.sectionTitle}>Interests</Text>
            <Text style={styles.detailText}>{interests}</Text>
          </GlassCard>
        )}

        {preferences && (
          <GlassCard style={styles.card}>
            <Text style={styles.sectionTitle}>Preferences & Likes</Text>
            <Text style={styles.detailText}>{preferences}</Text>
          </GlassCard>
        )}

        {notes && (
          <GlassCard style={styles.card}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.detailText}>{notes}</Text>
          </GlassCard>
        )}

        {/* Account Info */}
        <GlassCard style={styles.card}>
          <View style={styles.walletHeader}>
            <Text style={styles.label}>Account Balance</Text>
            <TouchableOpacity
              style={styles.topUpButton}
              onPress={() => setTopUpModalVisible(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.topUpButtonText}>Top Up</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.walletInfo}>
            <View style={styles.balanceContainer}>
              <Text style={styles.balanceLabel}>Available Balance</Text>
              <Text style={styles.balanceValue}>£{wallet.balance.toFixed(2)}</Text>
            </View>
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
          <View style={styles.walletHeader}>
            <Text style={styles.label}>Account Balance</Text>
            <TouchableOpacity
              style={styles.topUpButton}
              onPress={() => setTopUpModalVisible(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.topUpButtonText}>Top Up</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.walletInfo}>
            <View style={styles.balanceContainer}>
              <Text style={styles.balanceLabel}>Available Balance</Text>
              <Text style={styles.balanceValue}>£{wallet.balance.toFixed(2)}</Text>
            </View>
          </View>
        </GlassCard>


        <SeroButton
          title="Log out"
          onPress={handleLogout}
          variant="secondary"
          style={styles.button}
        />
      </ScrollView>

      <TopUpModal
        visible={topUpModalVisible}
        onClose={() => setTopUpModalVisible(false)}
        onTopUp={handleTopUp}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 24,
  },
  card: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.secondary,
    marginBottom: 8,
  },
  value: {
    fontSize: 18,
    color: colors.text.primary,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 12,
  },
  aboutText: {
    fontSize: 16,
    color: colors.text.secondary,
    lineHeight: 24,
  },
  button: {
    marginTop: 8,
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  topUpButton: {
    backgroundColor: colors.accent.primary,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  topUpButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.text.primary,
  },
  walletInfo: {
    gap: 12,
  },
  balanceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.secondary,
  },
  balanceValue: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: colors.accent.primary,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: 12,
  },
  profileUsername: {
    fontSize: 16,
    color: colors.text.secondary,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 16,
  },
  detailRow: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.secondary,
    marginBottom: 6,
  },
  detailValue: {
    fontSize: 16,
    color: colors.text.primary,
    fontWeight: '500',
  },
  detailText: {
    fontSize: 16,
    color: colors.text.primary,
    lineHeight: 24,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  tag: {
    backgroundColor: 'rgba(249, 201, 167, 0.3)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.accent.primary,
  },
  tagText: {
    fontSize: 14,
    color: colors.text.primary,
    fontWeight: '500',
  },
});

