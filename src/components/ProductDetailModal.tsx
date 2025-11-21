import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { colors } from '../theme/colors';
import { SeroButton } from './SeroButton';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  category: string;
}

interface ProductDetailModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onPurchase: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  visible,
  product,
  onClose,
  onPurchase,
}) => {
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);

  if (!product || !visible) {
    return null;
  }

  const handleLike = () => {
    setLiked(!liked);
    if (disliked) setDisliked(false);
  };

  const handleDislike = () => {
    setDisliked(!disliked);
    if (liked) setLiked(false);
  };

  // Truncate description to be shorter and punchy
  const getShortDescription = (description: string) => {
    if (!description || description.trim().length === 0) {
      return 'A thoughtfully curated product for your special occasion.';
    }
    
    // Try to get the first sentence
    const firstSentenceMatch = description.match(/^[^.!?]+[.!?]/);
    if (firstSentenceMatch) {
      return firstSentenceMatch[0].trim();
    }
    
    // If no sentence ending found, truncate to 120 characters
    const trimmed = description.trim();
    if (trimmed.length <= 120) {
      return trimmed;
    }
    
    // Find the last space before 120 characters to avoid cutting words
    const truncated = trimmed.substring(0, 120);
    const lastSpace = truncated.lastIndexOf(' ');
    if (lastSpace > 80) {
      return truncated.substring(0, lastSpace) + '...';
    }
    
    return truncated + '...';
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdropTouchable} />
        </TouchableWithoutFeedback>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.headerRow}>
              <View style={styles.headerSpacer} />
              <TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.7}>
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.productImageContainer}>
              <Text style={styles.productEmoji}>{product.emoji}</Text>
            </View>

            <View style={styles.productInfo}>
              <Text style={styles.productCategory}>{product.category}</Text>
              <Text style={styles.productName}>{product.name}</Text>
              
              <View style={styles.descriptionContainer}>
                <Text style={styles.descriptionLabel}>About This Product</Text>
                <Text style={styles.productDescription}>
                  {getShortDescription(product.description)}
                </Text>
              </View>

              <View style={styles.priceContainer}>
                <Text style={styles.priceLabel}>Price</Text>
                <Text style={styles.priceValue}>£{product.price.toFixed(2)}</Text>
              </View>

              <View style={styles.featuresContainer}>
                <Text style={styles.featuresTitle}>What's included:</Text>
                <View style={styles.featureItem}>
                  <Text style={styles.featureBullet}>•</Text>
                  <Text style={styles.featureText}>Premium quality</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureBullet}>•</Text>
                  <Text style={styles.featureText}>Fast shipping (3 days)</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureBullet}>•</Text>
                  <Text style={styles.featureText}>Thoughtfully curated</Text>
                </View>
              </View>
            </View>

            <View style={styles.reactionContainer}>
              <TouchableOpacity
                style={[styles.reactionButton, liked && styles.reactionButtonActive]}
                onPress={handleLike}
                activeOpacity={0.7}
              >
                <Text style={[styles.reactionEmoji, liked && styles.reactionEmojiActive]}>
                  👍
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.reactionButton, disliked && styles.reactionButtonDisliked]}
                onPress={handleDislike}
                activeOpacity={0.7}
              >
                <Text style={[styles.reactionEmoji, disliked && styles.reactionEmojiActive]}>
                  👎
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.buttonRow}>
              <SeroButton
                title="Buy"
                onPress={onPurchase}
                variant="primary"
                style={styles.button}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(58, 51, 45, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backdropTouchable: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90%',
    alignSelf: 'center',
    zIndex: 10,
  },
  modalContent: {
    borderRadius: 24,
    backgroundColor: colors.background.primary,
    padding: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderWidth: 1,
    borderColor: colors.background.divider,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 6,
    width: '100%',
  },
  headerSpacer: {
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.background.divider,
  },
  closeButtonText: {
    fontSize: 22,
    color: colors.text.primary,
    fontWeight: '300',
    lineHeight: 26,
    marginTop: -2,
  },
  productImageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    height: 100,
    borderWidth: 1,
    borderColor: colors.background.divider,
  },
  productEmoji: {
    fontSize: 48,
  },
  productInfo: {
    marginBottom: 12,
  },
  productCategory: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  productName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 10,
    lineHeight: 26,
    letterSpacing: 0.2,
  },
  descriptionContainer: {
    marginTop: 10,
    marginBottom: 12,
    paddingTop: 10,
    paddingBottom: 4,
    borderTopWidth: 1,
    borderTopColor: colors.background.divider,
    width: '100%',
  },
  descriptionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  productDescription: {
    fontSize: 13,
    color: colors.text.primary,
    lineHeight: 18,
    letterSpacing: 0.1,
    fontWeight: '400',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.background.divider,
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 13,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  priceValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.accent.primary,
    letterSpacing: 0.3,
  },
  featuresContainer: {
    marginTop: 2,
    marginBottom: 10,
  },
  featuresTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 6,
    letterSpacing: 0.1,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  featureBullet: {
    fontSize: 12,
    color: colors.accent.primary,
    marginRight: 6,
    fontWeight: '700',
    marginTop: 1,
  },
  featureText: {
    fontSize: 12,
    color: colors.text.primary,
    flex: 1,
    lineHeight: 16,
  },
  reactionContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
    marginBottom: 10,
    justifyContent: 'center',
  },
  reactionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.background.secondary,
    borderWidth: 1.5,
    borderColor: colors.background.divider,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reactionButtonActive: {
    backgroundColor: colors.accent.primary,
    borderColor: colors.accent.primary,
  },
  reactionButtonDisliked: {
    backgroundColor: colors.background.secondary,
    borderColor: colors.text.muted,
  },
  reactionEmoji: {
    fontSize: 20,
  },
  reactionEmojiActive: {
    opacity: 1,
  },
  buttonRow: {
    marginTop: 8,
    width: '100%',
  },
  button: {
    width: '100%',
  },
});

