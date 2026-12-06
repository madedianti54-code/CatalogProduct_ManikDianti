import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, Modal,
  TextInput, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { useCart } from './CartContext';

const GREEN = '#455536';
const BROWN = '#33291F';
const GRAY = '#6B5D4F';
const RED = '#B65C4A';

const rupiah = (n: number) =>
  'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const EMPTY_BUYER = { nama: '', hp: '', email: '', alamat: '', jam: '', catatan: '' };

type Field = {
  key: keyof typeof EMPTY_BUYER;
  label: string;
  placeholder: string;
  keyboardType?: 'phone-pad' | 'email-address' | 'numbers-and-punctuation';
  autoCapitalize?: 'none';
  multiline?: boolean;
};

const FIELDS: Field[] = [
  { key: 'nama', label: 'Nama lengkap *', placeholder: 'Nama penerima' },
  { key: 'hp', label: 'Nomor HP *', placeholder: '08xxxxxxxxxx', keyboardType: 'phone-pad' },
  { key: 'email', label: 'Email *', placeholder: 'nama@email.com', keyboardType: 'email-address', autoCapitalize: 'none' },
  { key: 'alamat', label: 'Alamat lengkap *', placeholder: 'Jalan, nomor rumah, kecamatan, kota', multiline: true },
  { key: 'jam', label: 'Jam pengiriman (opsional)', placeholder: 'Contoh: 14.00', keyboardType: 'numbers-and-punctuation' },
  { key: 'catatan', label: 'Catatan (opsional)', placeholder: 'Contoh: kirim sore hari' },
];

const IconButton = ({ name, size, color, onPress }: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  size: number;
  color: string;
  onPress: () => void;
}) => (
  <TouchableOpacity onPress={onPress}>
    <Ionicons name={name} size={size} color={color} />
  </TouchableOpacity>
);

const MainButton = ({ text, onPress }: { text: string; onPress: () => void }) => (
  <TouchableOpacity style={styles.checkout} onPress={onPress}>
    <Text style={styles.checkoutText}>{text}</Text>
  </TouchableOpacity>
);

const CancelLink = ({ onPress }: { onPress: () => void }) => (
  <TouchableOpacity onPress={onPress} style={{ alignSelf: 'center' }}>
    <Text style={styles.cancelText}>Batal</Text>
  </TouchableOpacity>
);

export default function CartScreen() {
  const { cart, removeFromCart, updateQuantity, clearCart } = useCart();
  const [buyerVisible, setBuyerVisible] = useState(false);
  const [qrisVisible, setQrisVisible] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [buyer, setBuyer] = useState(EMPTY_BUYER);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const checkout = () => {
    if (cart.length === 0) {
      return Alert.alert('Keranjang kosong', 'Tambahkan produk dulu ya.');
    }
    setBuyerVisible(true);
  };

  const continueToPayment = () => {
    const { nama, hp, email, alamat } = buyer;
    if (!nama.trim() || !hp.trim() || !email.trim() || !alamat.trim()) {
      return Alert.alert('Data belum lengkap', 'Nama, nomor HP, email, dan alamat wajib diisi.');
    }
    if (hp.replace(/\D/g, '').length < 10) {
      return Alert.alert('Nomor HP tidak valid', 'Masukkan nomor HP minimal 10 digit.');
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return Alert.alert('Email tidak valid', 'Masukkan alamat email yang benar.');
    }
    setBuyerVisible(false);
    setOrderId('ORD-' + Date.now());
    setQrisVisible(true);
  };

  const paid = () => {
    const { nama } = buyer;
    setQrisVisible(false);
    clearCart();
    setBuyer(EMPTY_BUYER);
    Alert.alert('Pembayaran berhasil', `Terima kasih, ${nama}! Pesananmu akan segera diproses.`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Keranjang Saya</Text>

      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="bag-outline" size={65} color={GREEN} />
          <Text style={styles.emptyTitle}>Keranjang masih kosong</Text>
          <Text style={styles.emptyText}>Yuk, temukan produk skincare favoritmu!</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 20 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.productInfo}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.category}>{item.category}</Text>
                  <Text style={styles.price}>{rupiah(item.price)}</Text>
                </View>

                <View style={styles.actions}>
                  <IconButton name="remove-circle-outline" size={25} color={GREEN}
                    onPress={() => updateQuantity(item.id, item.quantity - 1)} />
                  <Text style={styles.quantity}>{item.quantity}</Text>
                  <IconButton name="add-circle-outline" size={25} color={GREEN}
                    onPress={() => updateQuantity(item.id, item.quantity + 1)} />
                  <IconButton name="trash-outline" size={22} color={RED}
                    onPress={() => removeFromCart(item.id)} />
                </View>
              </View>
            )}
          />

          <View style={styles.footer}>
            <Text style={styles.totalLabel}>Total Belanja</Text>
            <Text style={styles.total}>{rupiah(total)}</Text>
            <MainButton text="Checkout" onPress={checkout} />
          </View>
        </>
      )}

      {/* Form data pembeli */}
      <Modal visible={buyerVisible} transparent animationType="slide">
        <KeyboardAvoidingView
          style={styles.modalBg}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.modalCard, { alignItems: 'stretch' }]}>
            <Text style={[styles.modalTitle, { textAlign: 'center' }]}>Data Pembeli</Text>

            <ScrollView style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled">
              {FIELDS.map(({ key, label, multiline, ...props }) => (
                <View key={key}>
                  <Text style={styles.label}>{label}</Text>
                  <TextInput
                    style={[styles.input, multiline && styles.inputMulti]}
                    value={buyer[key]}
                    onChangeText={(t) => setBuyer({ ...buyer, [key]: t })}
                    placeholderTextColor="#A89A8A"
                    multiline={multiline}
                    {...props}
                  />
                </View>
              ))}
            </ScrollView>

            <MainButton text="Lanjut ke Pembayaran" onPress={continueToPayment} />
            <CancelLink onPress={() => setBuyerVisible(false)} />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Pembayaran QRIS */}
      <Modal visible={qrisVisible} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Bayar dengan QRIS</Text>
            <Text style={styles.modalTotal}>{rupiah(total)}</Text>
            <QRCode value={`QRIS-DEMO|${orderId}|${total}`} size={200} />
            <Text style={styles.modalNote}>
              Scan QR ini dengan aplikasi e-wallet atau mobile banking.
            </Text>
            <MainButton text="Saya Sudah Bayar" onPress={paid} />
            <CancelLink onPress={() => setQrisVisible(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8EFE3', paddingTop: 60, paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: GREEN, marginBottom: 25 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: BROWN, marginTop: 15 },
  emptyText: { color: GRAY, marginTop: 8 },

  card: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, marginBottom: 14,
    shadowColor: GREEN, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08,
    shadowRadius: 10, elevation: 3,
  },
  productInfo: { marginBottom: 15 },
  name: { fontSize: 16, fontWeight: '700', color: BROWN },
  category: { fontSize: 12, color: '#8A8172', marginTop: 4 },
  price: { color: GREEN, fontWeight: '800', marginTop: 8 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  quantity: { fontSize: 16, fontWeight: '700' },

  footer: { backgroundColor: '#fff', padding: 20, borderTopLeftRadius: 18, borderTopRightRadius: 18 },
  totalLabel: { color: GRAY },
  total: { fontSize: 22, fontWeight: '800', color: GREEN, marginTop: 5 },
  checkout: { backgroundColor: GREEN, padding: 16, borderRadius: 15, alignItems: 'center', marginTop: 15 },
  checkoutText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  label: { fontSize: 13, color: GRAY, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: '#F8EFE3', borderRadius: 12, paddingHorizontal: 14,
    paddingVertical: 12, fontSize: 15, color: BROWN,
  },
  inputMulti: { height: 80, textAlignVertical: 'top' },

  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: '#fff', padding: 24, borderTopLeftRadius: 24,
    borderTopRightRadius: 24, alignItems: 'center', gap: 14,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: GREEN },
  modalTotal: { fontSize: 22, fontWeight: '800', color: BROWN },
  modalNote: { fontSize: 12, color: GRAY, textAlign: 'center' },
  cancelText: { color: RED, fontWeight: '600', marginTop: 4 },
});