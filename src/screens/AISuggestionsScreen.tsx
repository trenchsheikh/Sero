import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { GlassCard } from '../components/GlassCard';
import { SeroButton } from '../components/SeroButton';
import { colors } from '../theme/colors';
import { useWalletStore } from '../store/walletStore';
import { usePeopleStore } from '../store/peopleStore';
import { ProductDetailModal } from '../components/ProductDetailModal';

interface Message {
  id: string;
  type: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  category: string;
}

const SCREENING_QUESTIONS = [
  "What's your budget range?",
];

const CATEGORY_BUTTONS = ['Gift', 'Going out', 'Experience', 'Personalized', 'Subscription'];

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Personalized Photo Book',
    description: 'Create a stunning, hardcover photo book that tells your story together. Choose from premium paper options, elegant layouts, and custom cover designs. Perfect for capturing birthdays, anniversaries, or everyday moments. Each page is professionally printed with vibrant colors that last a lifetime. Includes up to 50 pages, premium binding, and a personalized message on the inside cover. A timeless keepsake that will be treasured for years to come.',
    price: 29.99,
    emoji: '📸',
    category: 'Personalized',
  },
  {
    id: '2',
    name: 'Gourmet Gift Basket',
    description: 'An exquisite collection of hand-selected premium treats from around the world. This carefully curated basket includes artisanal chocolates, gourmet cheeses, fine wines or sparkling beverages, luxury biscuits, and specialty preserves. Each item is chosen for its exceptional quality and unique flavor profile. Beautifully presented in a wicker basket with elegant packaging, making it perfect for any special occasion. A thoughtful gift that shows you care about the finer things in life.',
    price: 45.00,
    emoji: '🍫',
    category: 'Food & Drink',
  },
  {
    id: '3',
    name: 'Spa Day Voucher',
    description: 'Give the gift of complete relaxation and rejuvenation. This luxurious spa experience includes a full-body massage, facial treatment, and access to premium spa facilities including sauna, steam room, and relaxation lounge. The voucher is valid for 6 months and can be used at any of our partner luxury spas nationwide. Perfect for someone who deserves to unwind and be pampered. Includes complimentary refreshments and a take-home gift set with premium skincare products.',
    price: 75.00,
    emoji: '💆',
    category: 'Experience',
  },
  {
    id: '4',
    name: 'Custom Engraved Watch',
    description: 'A sophisticated timepiece crafted with precision and elegance. This premium watch features a classic design with a genuine leather strap and scratch-resistant mineral glass. The back can be personally engraved with a name, date, or special message up to 20 characters. Water-resistant and built to last, this watch combines timeless style with modern functionality. Presented in an elegant gift box, it\'s the perfect accessory for any occasion. A meaningful gift that will be worn and cherished for years.',
    price: 89.99,
    emoji: '⌚',
    category: 'Jewelry',
  },
  {
    id: '5',
    name: 'Flower Subscription',
    description: 'Brighten their home with fresh, seasonal flowers delivered directly to their door. This 3-month subscription includes monthly deliveries of hand-arranged bouquets featuring premium blooms that change with the seasons. Each arrangement is carefully crafted by expert florists and includes a personalized card with your message. The flowers are sourced from sustainable farms and arrive fresh, ready to display. Perfect for someone who loves having fresh flowers in their home. Includes care instructions and tips for extending the life of each bouquet.',
    price: 65.00,
    emoji: '🌸',
    category: 'Subscription',
  },
];

export const AISuggestionsScreen: React.FC = ({ navigation, route }: any) => {
  const { personName, personId, eventType } = route.params || {};
  const getPerson = usePeopleStore((state) => state.getPerson);
  const person = personId ? getPerson(personId) : null;

  const getOccasionText = () => {
    if (!eventType) return 'this special occasion';
    switch (eventType) {
      case 'birthday':
        return `${personName}'s birthday`;
      case 'anniversary':
        return `your anniversary with ${personName}`;
      default:
        return `this special day for ${personName}`;
    }
  };

  const getPersonContext = () => {
    if (!person) return '';
    const context = [];
    if (person.relationshipType) {
      context.push(`They're your ${person.relationshipType}`);
    }
    if (person.tags && person.tags.length > 0) {
      context.push(`They're interested in: ${person.tags.join(', ')}`);
    }
    return context.join('. ') + '.';
  };

  const [messages, setMessages] = useState<Message[]>(() => {
    const context = getPersonContext();
    const occasionText = getOccasionText();
    const initialText = context
      ? `Hi! I'm here to help you find the perfect gift for ${occasionText}. ${context} Let me ask you about your budget.`
      : `Hi! I'm here to help you find the perfect gift for ${occasionText}. Let me ask you about your budget.`;
    
    return [
      {
        id: '1',
        type: 'ai',
        text: initialText,
        timestamp: new Date(),
      },
      {
        id: '2',
        type: 'ai',
        text: SCREENING_QUESTIONS[0],
        timestamp: new Date(),
      },
    ];
  });
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [showProducts, setShowProducts] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showProductDetail, setShowProductDetail] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const dot1 = useSharedValue(0.3);
  const dot2 = useSharedValue(0.3);
  const dot3 = useSharedValue(0.3);


  useEffect(() => {
    if (messages.length > 0) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  // Animate typing dots
  useEffect(() => {
    if (isTyping) {
      const animateDots = () => {
        dot1.value = withRepeat(
          withSequence(
            withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) }),
            withTiming(0.3, { duration: 400, easing: Easing.inOut(Easing.ease) })
          ),
          -1,
          false
        );
        dot2.value = withRepeat(
          withSequence(
            withTiming(0.3, { duration: 400, easing: Easing.inOut(Easing.ease) }),
            withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) }),
            withTiming(0.3, { duration: 400, easing: Easing.inOut(Easing.ease) })
          ),
          -1,
          false
        );
        dot3.value = withRepeat(
          withSequence(
            withTiming(0.3, { duration: 400, easing: Easing.inOut(Easing.ease) }),
            withTiming(0.3, { duration: 400, easing: Easing.inOut(Easing.ease) }),
            withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) }),
            withTiming(0.3, { duration: 400, easing: Easing.inOut(Easing.ease) })
          ),
          -1,
          false
        );
      };
      animateDots();
    } else {
      dot1.value = 0.3;
      dot2.value = 0.3;
      dot3.value = 0.3;
    }
  }, [isTyping]);

  const dot1Style = useAnimatedStyle(() => ({
    opacity: dot1.value,
  }));
  const dot2Style = useAnimatedStyle(() => ({
    opacity: dot2.value,
  }));
  const dot3Style = useAnimatedStyle(() => ({
    opacity: dot3.value,
  }));

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setAnswers((prev) => [...prev, inputText.trim()]);
    setInputText('');

    // Show typing indicator
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      setIsTyping(false);
      
      if (currentQuestionIndex < SCREENING_QUESTIONS.length - 1) {
        const nextQuestion: Message = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          text: SCREENING_QUESTIONS[currentQuestionIndex + 1],
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, nextQuestion]);
        setCurrentQuestionIndex((prev) => prev + 1);
      } else {
        // After all questions, show category buttons
        const aiResponse: Message = {
          id: (Date.now() + 2).toString(),
          type: 'ai',
          text: 'Great! What type of suggestion are you looking for?',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiResponse]);
        setShowButtons(true);
      }
    }, 1500);
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setShowButtons(false);
    setIsTyping(true);

    // User message showing selected category
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: category,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // AI working on finding suggestions
    setTimeout(() => {
      setIsTyping(false);
      const aiResponse: Message = {
        id: (Date.now() + 3).toString(),
        type: 'ai',
        text: `Perfect! Here are some great ${category.toLowerCase()} suggestions:`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
      setShowProducts(true);
    }, 2000);
  };

  const handleSelectProduct = (product: Product) => {
    console.log('Product selected:', product.name);
    setSelectedProduct(product);
    setShowProductDetail(true);
    console.log('Modal should be visible now');
  };

  const handlePurchaseFromDetail = () => {
    if (selectedProduct) {
      setShowProductDetail(false);
      setShowCheckout(true);
    }
  };

  if (showCheckout && selectedProduct) {
    return (
      <CheckoutScreen
        product={selectedProduct}
        onComplete={() => {
          setShowCheckout(false);
          setSelectedProduct(null);
          navigation.goBack();
        }}
        onCancel={() => {
          setShowCheckout(false);
          setSelectedProduct(null);
        }}
      />
    );
  }

  return (
    <>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>AI Suggestions</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesContainer}
            contentContainerStyle={styles.messagesContent}
          >
            {messages.map((message) => (
              <View
                key={message.id}
                style={[
                  styles.messageContainer,
                  message.type === 'user' ? styles.userMessage : styles.aiMessage,
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    message.type === 'user' ? styles.userMessageText : styles.aiMessageText,
                  ]}
                >
                  {message.text}
                </Text>
              </View>
            ))}

            {isTyping && (
              <View style={[styles.messageContainer, styles.aiMessage]}>
                <View style={styles.typingIndicator}>
                  <Animated.View style={[styles.typingDot, dot1Style]} />
                  <Animated.View style={[styles.typingDot, dot2Style]} />
                  <Animated.View style={[styles.typingDot, dot3Style]} />
                </View>
              </View>
            )}

            {showButtons && !isTyping && (
              <View style={[styles.messageContainer, styles.aiMessage]}>
                <View style={styles.buttonsContainer}>
                  {CATEGORY_BUTTONS.map((category) => (
                    <TouchableOpacity
                      key={category}
                      style={styles.categoryButton}
                      onPress={() => handleCategorySelect(category)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.categoryButtonText}>{category}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {showProducts && (
              <View style={styles.productsContainer}>
                <Text style={styles.productsTitle}>Suggested Gifts</Text>
                <View style={styles.productsGrid}>
                  {MOCK_PRODUCTS.map((product) => (
                    <TouchableOpacity
                      key={product.id}
                      onPress={() => handleSelectProduct(product)}
                      activeOpacity={0.7}
                      style={styles.productCardTouchable}
                    >
                      <GlassCard style={styles.productCard}>
                        <View style={styles.productImageWrapper}>
                          <View style={styles.productImageContainer}>
                            <Text style={styles.productEmoji}>{product.emoji}</Text>
                          </View>
                        </View>
                        <View style={styles.productCardInfo}>
                          <Text style={styles.productCardName} numberOfLines={2}>
                            {product.name}
                          </Text>
                          <Text style={styles.productCardPrice}>£{product.price.toFixed(2)}</Text>
                          <Text style={styles.productCardCategory}>{product.category}</Text>
                        </View>
                      </GlassCard>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>

          {!showButtons && (
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={inputText}
                onChangeText={setInputText}
                placeholder={showProducts ? "Ask about products..." : "Type your answer..."}
                placeholderTextColor={colors.text.muted}
                onSubmitEditing={handleSendMessage}
                returnKeyType="send"
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={handleSendMessage}
                activeOpacity={0.7}
              >
                <Text style={styles.sendButtonText}>Send</Text>
              </TouchableOpacity>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>

      <ProductDetailModal
        visible={showProductDetail}
        product={selectedProduct}
        onClose={() => {
          setShowProductDetail(false);
          setSelectedProduct(null);
        }}
        onPurchase={handlePurchaseFromDetail}
      />
    </>
  );
};

const CheckoutScreen: React.FC<{
  product: Product;
  onComplete: () => void;
  onCancel: () => void;
}> = ({ product, onComplete, onCancel }) => {
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);
  const balance = useWalletStore((state) => state.balance);
  const spend = useWalletStore((state) => state.spend);

  const handleCheckout = () => {
    if (balance < product.price) {
      alert('Insufficient funds. Please top up your balance.');
      return;
    }

    setProcessing(true);
    setTimeout(() => {
      spend(product.price, `Purchase: ${product.name}`);
      setProcessing(false);
      setCompleted(true);
    }, 1500);
  };

  if (completed) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.completionContainer}>
          <Text style={styles.completionEmoji}>✅</Text>
          <Text style={styles.completionTitle}>Order Confirmed!</Text>
          <Text style={styles.completionText}>
            Your order for {product.emoji} {product.name} has been placed.
          </Text>
          <Text style={styles.shippingText}>📦 Shipped - Coming in 3 days</Text>
          <SeroButton
            title="Done"
            onPress={onComplete}
            variant="primary"
            style={styles.completionButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.checkoutContainer}>
        <Text style={styles.checkoutTitle}>Checkout</Text>

        <GlassCard style={styles.checkoutCard}>
          <View style={styles.checkoutProduct}>
            <Text style={styles.checkoutEmoji}>{product.emoji}</Text>
            <View style={styles.checkoutProductInfo}>
              <Text style={styles.checkoutProductName}>{product.name}</Text>
              <Text style={styles.checkoutProductDescription}>{product.description}</Text>
            </View>
          </View>
        </GlassCard>

        <GlassCard style={styles.checkoutCard}>
          <View style={styles.checkoutRow}>
            <Text style={styles.checkoutLabel}>Subtotal</Text>
            <Text style={styles.checkoutValue}>£{product.price.toFixed(2)}</Text>
          </View>
          <View style={styles.checkoutRow}>
            <Text style={styles.checkoutLabel}>Shipping</Text>
            <Text style={styles.checkoutValue}>Free</Text>
          </View>
          <View style={[styles.checkoutRow, styles.checkoutTotal]}>
            <Text style={styles.checkoutTotalLabel}>Total</Text>
            <Text style={styles.checkoutTotalValue}>£{product.price.toFixed(2)}</Text>
          </View>
        </GlassCard>

        <GlassCard style={styles.checkoutCard}>
          <View style={styles.checkoutRow}>
            <Text style={styles.checkoutLabel}>Available Balance</Text>
            <Text style={styles.checkoutValue}>£{balance.toFixed(2)}</Text>
          </View>
          {balance < product.price && (
            <Text style={styles.insufficientFunds}>
              Insufficient funds. Please top up your balance.
            </Text>
          )}
        </GlassCard>

        <View style={styles.checkoutButtons}>
          <SeroButton
            title="Cancel"
            onPress={onCancel}
            variant="secondary"
            style={styles.checkoutButton}
          />
          <SeroButton
            title={processing ? 'Processing...' : 'Complete Purchase'}
            onPress={handleCheckout}
            variant="primary"
            style={styles.checkoutButton}
            disabled={processing || balance < product.price}
            loading={processing}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.divider,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: colors.text.primary,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
  },
  placeholder: {
    width: 60,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
    paddingBottom: 100,
  },
  messageContainer: {
    marginBottom: 16,
    maxWidth: '80%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accent.primary,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    padding: 12,
  },
  aiMessage: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    padding: 12,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userMessageText: {
    color: colors.text.primary,
  },
  aiMessageText: {
    color: colors.text.primary,
  },
  productsContainer: {
    marginTop: 20,
    marginBottom: 20,
    paddingHorizontal: 0,
  },
  productsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 20,
    letterSpacing: 0.2,
    paddingHorizontal: 4,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 0,
  },
  productCardTouchable: {
    width: '48%',
    marginBottom: 14,
  },
  productCard: {
    width: '100%',
    marginBottom: 0,
    overflow: 'hidden',
    minHeight: 200,
  },
  productImageWrapper: {
    width: '100%',
    aspectRatio: 1,
    marginBottom: 0,
  },
  productImageContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.background.secondary,
    borderRadius: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0,
    borderColor: 'transparent',
  },
  productEmoji: {
    fontSize: 52,
  },
  productCardInfo: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 14,
  },
  productCardName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 10,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  productCardPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.accent.primary,
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  productCardCategory: {
    fontSize: 11,
    color: colors.text.muted,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.background.divider,
    backgroundColor: colors.background.primary,
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text.primary,
  },
  sendButton: {
    backgroundColor: colors.accent.primary,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  sendButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
  },
  checkoutContainer: {
    flex: 1,
    padding: 20,
  },
  checkoutTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 20,
  },
  checkoutCard: {
    marginBottom: 16,
  },
  checkoutProduct: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkoutEmoji: {
    fontSize: 40,
    marginRight: 12,
  },
  checkoutProductInfo: {
    flex: 1,
  },
  checkoutProductName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  checkoutProductDescription: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  checkoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkoutTotal: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.background.divider,
  },
  checkoutLabel: {
    fontSize: 15,
    color: colors.text.secondary,
  },
  checkoutValue: {
    fontSize: 15,
    color: colors.text.primary,
    fontWeight: '500',
  },
  checkoutTotalLabel: {
    fontSize: 18,
    color: colors.text.primary,
    fontWeight: '600',
  },
  checkoutTotalValue: {
    fontSize: 18,
    color: colors.text.primary,
    fontWeight: '600',
  },
  insufficientFunds: {
    fontSize: 13,
    color: colors.status.error,
    marginTop: 8,
  },
  checkoutButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 'auto',
    paddingTop: 20,
  },
  checkoutButton: {
    flex: 1,
  },
  completionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  completionEmoji: {
    fontSize: 64,
    marginBottom: 24,
  },
  completionTitle: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  completionText: {
    fontSize: 16,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  shippingText: {
    fontSize: 18,
    fontWeight: '500',
    color: colors.accent.primary,
    textAlign: 'center',
    marginBottom: 32,
  },
  completionButton: {
    minWidth: 200,
  },
  typingIndicator: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.text.secondary,
  },
  buttonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  categoryButton: {
    backgroundColor: colors.accent.primary,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.accent.primary,
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
  },
});

