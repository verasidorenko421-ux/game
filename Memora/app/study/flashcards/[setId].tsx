import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useSets } from '@/store/setsStore';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { database } from '@/db/database';

export default function FlashcardsScreen() {
  const { setId } = useLocalSearchParams<{ setId: string }>();
  const { loadSets } = useSets();
  const [cards, setCards] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showExit, setShowExit] = useState(false);

  useEffect(() => {
    const loadCards = async () => {
      try {
        const setsCollection = database.get('sets');
        const set = await setsCollection.find(setId);
        const foundCards = await set.cards.fetch();
        setCards(foundCards.sort((a, b) => a.order - b.order));
      } catch (error) { console.error('Load cards error:', error); }
      finally { setLoading(false); }
    };
    loadCards();
  }, [setId]);

  const speak = (text: string, lang: string) => {
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'ru' ? 'ru-RU' : 'en-US';
      speechSynthesis.speak(utterance);
    } catch (error) { console.log('TTS error:', error); }
  };

  const handleFlip = () => setFlipped(true);
  const nextCard = () => { if (currentIndex < cards.length - 1) { setCurrentIndex(c => c + 1); setFlipped(false); } };
  const prevCard = () => { if (currentIndex > 0) { setCurrentIndex(c => c - 1); setFlipped(false); } };

  if (loading) return <View className="flex-1 items-center justify-center"><Text>Загрузка...</Text></View>;
  if (cards.length === 0) return <View className="flex-1 items-center justify-center"><Text className="text-gray-500">Нет карточек</Text></View>;

  const card = cards[currentIndex];
  const progress = ((currentIndex + 1) / cards.length) * 100;

  return (
    <View className="flex-1 bg-white">
      <View className="px-4 py-4 flex-row items-center justify-between border-b border-border">
        <TouchableOpacity onPress={() => setShowExit(true)} className="p-2"><Ionicons name="ios-close" size={28} color="#FF0000" /></TouchableOpacity>
        <View className="flex-1"><View className="h-2 bg-gray-200 rounded-full overflow-hidden"><View style={{ height: '100%', backgroundColor: '#FF0000', width: `${progress}%` }} /></View><Text className="text-xs text-gray-500 text-center mt-1">{currentIndex + 1} / {cards.length}</Text></View>
        <TouchableOpacity onPress={() => speak(card.word, 'en')} className="p-2"><Ionicons name="ios-volume-high" size={28} color="#FF0000" /></TouchableOpacity>
      </View>

      <View className="flex-1 items-center justify-center px-4">
        <View className="flashcard w-full max-w-[360px]">
          {!flipped ? (
            <>
              <Text className="text-2xl font-bold text-black text-center mb-4" numberOfLines={3}>{card.word}</Text>
              <TouchableOpacity onPress={handleFlip} className="mt-4 px-6 py-2 bg-gray-100 rounded-lg"><Text className="text-gray-600">Нажмите чтобы перевернуть</Text></TouchableOpacity>
            </>
          ) : (
            <>
              <Text className="text-2xl font-medium text-gray-800 text-center mb-4" numberOfLines={3}>{card.definition}</Text>
              <TouchableOpacity onPress={() => speak(card.definition, 'ru')} className="mt-4 px-6 py-2 bg-gray-100 rounded-lg"><Text className="text-gray-600">🔊 Произнести</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => { setFlipped(false); }} className="mt-2 px-6 py-2 bg-gray-100 rounded-lg"><Text className="text-gray-600">Назад</Text></TouchableOpacity>
            </>
          )}
        </View>
      </View>

      <View className="px-4 py-6 flex-row items-center justify-between">
        <TouchableOpacity onPress={prevCard} disabled={currentIndex === 0} className="p-3 rounded-full bg-gray-100 disabled:opacity-30"><Ionicons name="ios-chevron-back" size={32} color="#FF0000" /></TouchableOpacity>
        <View className="flex-row gap-3">
          <TouchableOpacity className="px-4 py-2 bg-red-100 rounded-lg"><Text className="text-sm text-primary font-medium">Сложно</Text></TouchableOpacity>
          <TouchableOpacity className="px-4 py-2 bg-green-100 rounded-lg"><Text className="text-sm text-green-700 font-medium">Легко</Text></TouchableOpacity>
        </View>
        <TouchableOpacity onPress={nextCard} disabled={currentIndex === cards.length - 1} className="p-3 rounded-full bg-gray-100 disabled:opacity-30"><Ionicons name="ios-chevron-forward" size={32} color="#FF0000" /></TouchableOpacity>
      </View>

      {showExit && <View className="flex-1 bg-black bg-opacity-50 justify-center px-4"><View className="card"><Text className="text-xl font-bold mb-4 text-center">Выйти?</Text><Text className="text-gray-600 text-center mb-6">Прогресс не сохранится</Text><View className="flex-row gap-3"><TouchableOpacity onPress={() => setShowExit(false)} className="btn-secondary flex-1">Продолжить</TouchableOpacity><TouchableOpacity onPress={() => router.back()} className="btn-primary flex-1">Выйти</TouchableOpacity></View></View></View>}
    </View>
  );
}