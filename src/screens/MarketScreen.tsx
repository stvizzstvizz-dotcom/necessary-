import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';
import { GlassCard } from '../components/GlassCard';
import { GiftAnimationModal } from '../components/GiftAnimationModal';

export const MarketScreen = ({ currentUser, setCurrentUser }: any) => {
  const { scale, isLight } = useTheme();
  const textColor = isLight ? '#0F172A' : '#F8FAFC';

  const [promoInput, setPromoInput] = useState('');
  const [gifts, setGifts] = useState<any[]>([]);
  const [myGifts, setMyGifts] = useState<any[]>([]);
  const [dropSticker, setDropSticker] = useState<any>(null);
  const [p2pStickers, setP2pStickers] = useState<any[]>([]);
  const [recipientUsername, setRecipientUsername] = useState('');
  const [giftAnim, setGiftAnim] = useState<{ visible: boolean; emoji: string; title: string }>({
    visible: false, emoji: '', title: '',
  });

  const loadMarket = async () => {
    const [{ data: gCat }, { data: myG }, { data: drop }, { data: p2p }] = await Promise.all([
      supabase.from('gift_catalog').select('*').order('price_tk', { ascending: true }),
      supabase.from('user_gifts').select('*, gift_catalog(*)').eq('owner_id', currentUser.id),
      supabase.from('market_stickers').select('*').eq('id', 'money_drop_10k').single(),
      supabase.from('user_stickers').select('*, market_stickers(*)').eq('is_for_sale', true),
    ]);
    setGifts(gCat || []);
    setMyGifts(myG || []);
    setDropSticker(drop);
    setP2pStickers(p2p || []);
  };

  useEffect(() => { loadMarket(); }, []);

  const redeemPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    const { data: promo } = await supabase.from('promo_codes').select('*').eq('code', code).single();

    if (!promo || promo.current_uses >= promo.max_uses) {
      return Alert.alert('Ошибка', 'Промокод недействителен или уже использован');
    }

    await supabase.from('promo_codes').update({ current_uses: promo.current_uses + 1 }).eq('code', code);
    const newBalance = Number(currentUser.tokens_balance) + Number(promo.reward_tokens);
    const { data: updatedUser } = await supabase
      .from('users')
      .update({ tokens_balance: newBalance })
      .eq('id', currentUser.id)
      .select()
      .single();

    setCurrentUser(updatedUser);
    setPromoInput('');
    Alert.alert('Успешно!', `Начислено +${promo.reward_tokens.toLocaleString()} тк`);
  };

  const buyLimitedSticker = async () => {
    if (!dropSticker || dropSticker.remaining_supply <= 0) {
      return Alert.alert('Распродано', 'Все 10 000 стикеров уже раскуплены! Ищите их на P2P-рынке.');
    }
    if (currentUser.tokens_balance < dropSticker.price_tk) {
      return Alert.alert('Недостаточно тк', 'Активируйте промокод для пополнения баланса');
    }

    const serialNumber = dropSticker.total_supply - dropSticker.remaining_supply + 1;
    await supabase
      .from('market_stickers')
      .update({ remaining_supply: dropSticker.remaining_supply - 1 })
      .eq('id', dropSticker.id);

    await supabase.from('user_stickers').insert({
      sticker_id: dropSticker.id,
      owner_id: currentUser.id,
      serial_number: serialNumber,
      is_orbiting: true,
    });

    const newBalance = currentUser.tokens_balance - dropSticker.price_tk;
    const { data: u } = await supabase
      .from('users')
      .update({ tokens_balance: newBalance })
      .eq('id', currentUser.id)
      .select()
      .single();

    setCurrentUser(u);
    loadMarket();
    Alert.alert('Куплено!', `Стикер #${serialNumber} теперь крутится вокруг вашей аватарки!`);
  };

  const sendGift = async (gift: any) => {
    const clean = recipientUsername.trim().replace(/^@/, '').toLowerCase();
    if (!clean) return Alert.alert('Укажите получателя', 'Введите @username выше');
    if (currentUser.tokens_balance < gift.price_tk) {
      return Alert.alert('Недостаточно тк', `Нужно ${gift.price_tk} тк`);
    }

    const { data: target } = await supabase.from('users').select('id').eq('username', clean).single();
    if (!target) return Alert.alert('Ошибка', 'Пользователь не найден');

    await supabase.from('user_gifts').insert({
      gift_id: gift.id,
      sender_id: currentUser.id,
      owner_id: target.id,
    });

    const newBalance = currentUser.tokens_balance - gift.price_tk;
    const { data: u } = await supabase
      .from('users')
      .update({ tokens_balance: newBalance })
      .eq('id', currentUser.id)
      .select()
      .single();

    setCurrentUser(u);
    setGiftAnim({ visible: true, emoji: gift.emoji, title: gift.title });
  };

  const sellGiftWithFee = async (userGift: any) => {
    const originalPrice = userGift.gift_catalog.price_tk;
    const payout = Math.floor(originalPrice * 0.9);

    await supabase.from('user_gifts').delete().eq('id', userGift.id);
    const newBalance = Number(currentUser.tokens_balance) + payout;
    const { data: u } = await supabase
      .from('users')
      .update({ tokens_balance: newBalance })
      .eq('id', currentUser.id)
      .select()
      .single();

    setCurrentUser(u);
    loadMarket();
    Alert.alert('Продано', `Вы получили ${payout} тк (удержана комиссия 10%)`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 110, gap: 14 }}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: textColor, fontSize: 24 * scale }]}>Necessary Market</Text>
        <View style={styles.balanceBadge}>
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 * scale }}>
            {Number(currentUser.tokens_balance).toLocaleString()} тк
          </Text>
        </View>
      </View>

      <GlassCard style={{ gap: 8 }}>
        <Text style={{ color: textColor, fontWeight: '700' }}>Активация промокода</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            style={[styles.input, { flex: 1, color: textColor }]}
            placeholder="Введите промокод..."
            placeholderTextColor="#8892A6"
            autoCapitalize="characters"
            value={promoInput}
            onChangeText={setPromoInput}
          />
          <TouchableOpacity style={styles.btn} onPress={redeemPromo}>
            <Text style={{ color: '#FFF', fontWeight: '700' }}>OK</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {dropSticker && dropSticker.remaining_supply > 0 && (
        <GlassCard style={{ gap: 8, borderColor: '#10B981' }}>
          <Text style={{ color: '#34D399', fontWeight: '800', fontSize: 12 }}>LIMITED DROP • 10 000 ШТ.</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Text style={{ fontSize: 38 }}>{dropSticker.icon}</Text>
              <View>
                <Text style={{ color: textColor, fontWeight: '700', fontSize: 16 }}>{dropSticker.title}</Text>
                <Text style={{ color: '#8892A6', fontSize: 12 }}>
                  Осталось: {dropSticker.remaining_supply} / {dropSticker.total_supply}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={[styles.btn, { backgroundColor: '#10B981' }]} onPress={buyLimitedSticker}>
              <Text style={{ color: '#FFF', fontWeight: '700' }}>{dropSticker.price_tk} тк</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>
      )}

      <GlassCard style={{ gap: 10 }}>
        <Text style={{ color: textColor, fontWeight: '700', fontSize: 16 }}>Подарки</Text>
        <TextInput
          style={[styles.input, { color: textColor }]}
          placeholder="Кому подарить (@username)"
          placeholderTextColor="#8892A6"
          autoCapitalize="none"
          value={recipientUsername}
          onChangeText={setRecipientUsername}
        />
        <View style={styles.grid}>
          {gifts.map((g) => (
            <TouchableOpacity key={g.id} style={styles.giftCard} onPress={() => sendGift(g)}>
              <Text style={{ fontSize: 28 }}>{g.emoji}</Text>
              <Text style={{ color: '#FFF', fontSize: 12, marginTop: 4 }}>{g.title}</Text>
              <Text style={{ color: '#60A5FA', fontWeight: '700', fontSize: 12 }}>{g.price_tk} тк</Text>
            </TouchableOpacity>
          ))}
        </View>
      </GlassCard>

      {myGifts.length > 0 && (
        <GlassCard style={{ gap: 8 }}>
          <Text style={{ color: textColor, fontWeight: '700' }}>Мои подарки</Text>
          {myGifts.map((ug) => (
            <View key={ug.id} style={styles.rowBetween}>
              <Text style={{ color: textColor }}>
                {ug.gift_catalog.emoji} {ug.gift_catalog.title}
              </Text>
              <TouchableOpacity onPress={() => sellGiftWithFee(ug)}>
                <Text style={{ color: '#F59E0B', fontSize: 12 }}>
                  Продать ({Math.floor(ug.gift_catalog.price_tk * 0.9)} тк)
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </GlassCard>
      )}

      <GlassCard style={{ gap: 8 }}>
        <Text style={{ color: textColor, fontWeight: '700' }}>P2P-Рынок стикеров ({p2pStickers.length})</Text>
        {p2pStickers.length === 0 ? (
          <Text style={{ color: '#8892A6', fontSize: 12 }}>Пока никто не выставил стикеры на продажу</Text>
        ) : (
          p2pStickers.map((item) => (
            <View key={item.id} style={styles.rowBetween}>
              <Text style={{ color: textColor }}>
                {item.market_stickers.icon} #{item.serial_number}
              </Text>
              <Text style={{ color: '#34D399', fontWeight: '700' }}>{item.resale_price_tk} тк</Text>
            </View>
          ))
        )}
      </GlassCard>

      <GiftAnimationModal
        visible={giftAnim.visible}
        emoji={giftAnim.emoji}
        title={giftAnim.title}
        onDone={() => setGiftAnim({ ...giftAnim, visible: false })}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 54 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontWeight: '800' },
  balanceBadge: { backgroundColor: '#3B82F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  input: { backgroundColor: 'rgba(148,163,184,0.12)', padding: 10, borderRadius: 10 },
  btn: { backgroundColor: '#3B82F6', paddingHorizontal: 16, justifyContent: 'center', borderRadius: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  giftCard: {
    width: '31%', backgroundColor: 'rgba(255,255,255,0.06)', padding: 10,
    borderRadius: 14, alignItems: 'center',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
});
