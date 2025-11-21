import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  TextInput,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

interface TopUpModalProps {
  visible: boolean;
  onClose: () => void;
  onTopUp: (amount: number) => void;
}

export const TopUpModal: React.FC<TopUpModalProps> = ({ visible, onClose, onTopUp }) => {
  const [amount, setAmount] = useState('');
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    if (visible) {
      scale.value = withTiming(1, {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      });
      opacity.value = withTiming(1, {
        duration: 350,
        easing: Easing.out(Easing.ease),
      });
    } else {
      scale.value = withTiming(0.95, {
        duration: 250,
        easing: Easing.in(Easing.ease),
      });
      opacity.value = withTiming(0, {
        duration: 250,
        easing: Easing.in(Easing.ease),
      });
      setAmount('');
    }
  }, [visible]);

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const handleTopUp = () => {
    const numAmount = parseFloat(amount);
    if (numAmount > 0) {
      onTopUp(numAmount);
      onClose();
    }
  };

  const quickAmounts = [10, 25, 50, 100];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <TouchableWithoutFeedback>
            <Animated.View style={[styles.modalContainer, modalStyle]}>
              <View style={styles.modalContent}>
                <Text style={styles.title}>Top Up Balance</Text>
                <Text style={styles.subtitle}>Add funds to your account</Text>

                <View style={styles.quickAmounts}>
                  {quickAmounts.map((quickAmount) => (
                    <TouchableOpacity
                      key={quickAmount}
                      style={styles.quickAmountButton}
                      onPress={() => setAmount(quickAmount.toString())}
                    >
                      <Text style={styles.quickAmountText}>£{quickAmount}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Amount (£)</Text>
                  <TextInput
                    style={styles.input}
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0.00"
                    placeholderTextColor={colors.text.muted}
                    keyboardType="decimal-pad"
                  />
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={onClose}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={handleTopUp}
                    activeOpacity={0.8}
                    disabled={!amount || parseFloat(amount) <= 0}
                  >
                    <Text style={styles.confirmButtonText}>Top Up</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 360,
  },
  modalContent: {
    borderRadius: 20,
    backgroundColor: '#4A3A2A',
    padding: 24,
    borderWidth: 1.5,
    borderColor: '#5C4A3A',
  },
  title: {
    fontSize: 22,
    fontWeight: '500',
    color: colors.background.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: colors.background.secondary,
    marginBottom: 20,
    textAlign: 'center',
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  quickAmountButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.background.secondary + '30',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.background.secondary + '60',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.background.primary,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.background.secondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.background.secondary + '20',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.background.secondary + '40',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.background.secondary + '80',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.background.primary,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: colors.accent.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text.primary,
  },
});

