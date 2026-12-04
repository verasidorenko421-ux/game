import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSets } from '@/store/setsStore';
import { useFolders } from '@/store/foldersStore';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const languages = [
  { code: 'ru', name: 'Русский' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
];

export default function CreateSetScreen() {
  const { createSet, addCard } = useSets();
  const { folders } = useFolders();
  const params = useLocalSearchParams<{ folderId?: string; name?: string; lang?: string; targetLang?: string }>();
  
  const [name, setName] = useState(params.name || '');
  const [sourceLang, setSourceLang] = useState(params.lang || 'ru');
  const [targetLang, setTargetLang] = useState(params.targetLang || 'en');
  const [folderId, setFolderId] = useState(params.folderId || '');
  const [cards, setCards] = useState<{ word: string; definition: string }[]>([{ word: '', definition: '' }]);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Ошибка', 'Введите название набора'); return; }
    if (cards.every(c => !c.word.trim() && !c.definition.trim())) { Alert.alert('Ошибка', 'Добавьте хотя бы одну карточку'); return; }

    setSaving(true);
    try {
      const setId = await createSet(name, sourceLang, targetLang, folderId || undefined);
      for (const card of cards) {
        if (card.word.trim() || card.definition.trim()) {
          await addCard(setId, card.word, card.definition);
        }
      }
      router.back();
    } catch (error) { Alert.alert('Ошибка', 'Не удалось создать набор'); }
    finally { setSaving(false); }
  };

  const updateCard = (index: number, field: 'word' | 'definition', value: string) => {
    setCards(prev => prev.map((c, i) => i === index ? { ...c, [field]: value } : c));
  };

  const addCardField = () => setCards(prev => [...prev, { word: '', definition: '' }]);
  const removeCard = (index: number) => { if (cards.length <= 1) return; setCards(prev => prev.filter((_, i) => i !== index)); };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1 bg-white">
      <ScrollView className="flex-1 px-4 py-4" keyboardShouldPersistTaps="handled">
        <View className="flex-row items-center justify-between mb-6">
          <TouchableOpacity onPress={() => router.back()} className="p-2"><Ionicons name="ios-arrow-back" size={28} color="#FF0000" /></TouchableOpacity>
          <Text className="text-xl font-bold text-black flex-1 text-center">Новый набор</Text>
          <View style={{ width: 44 }} />
        </View>

        <TextInput placeholder="Название набора" value={name} onChangeText={setName} className="input-field mb-4 text-lg" autoFocus />

        <View className="flex-row gap-3 mb-4">
          <View className="flex-1"><Text className="text-sm text-gray-600 mb-1">Язык слов</Text>
            <TouchableOpacity className="input-field justify-center"><Text>{languages.find(l => l.code === sourceLang)?.name}</Text></TouchableOpacity></View>
          <View className="flex-1 items-center justify-center"><Ionicons name="ios-arrow-forward" size={24} color="#FF0000" /></View>
          <View className="flex-1"><Text className="text-sm text-gray-600 mb-1">Язык перевода</Text>
            <TouchableOpacity className="input-field justify-center"><Text>{languages.find(l => l.code === targetLang)?.name}</Text></TouchableOpacity></View>
        </View>

        <View className="mb-4"><Text className="text-sm text-gray-600 mb-1">Папка</Text>
          <TouchableOpacity className="input-field justify-center"><Text>{folderId ? folders.find(f => f.id === folderId)?.name || 'Выбрать папку' : 'Без папки (корень)'}</Text></TouchableOpacity></View>

        <Text className="text-lg font-semibold mb-3">Карточки</Text>
        {cards.map((card, index) => (
          <View key={index} className="card mb-3 relative">
            <TouchableOpacity onPress={() => removeCard(index)} className="absolute top-2 right-2 p-1"><Ionicons name="ios-close-circle" size={24} color="#FF0000" /></TouchableOpacity>
            <View className="mb-2"><Text className="text-sm text-gray-600 mb-1">Слово / Термин</Text>
              <TextInput value={card.word} onChangeText={v => updateCard(index, 'word', v)} placeholder="Введите слово" className="input-field" /></View>
            <View><Text className="text-sm text-gray-600 mb-1">Перевод / Определение</Text>
              <TextInput value={card.definition} onChangeText={v => updateCard(index, 'definition', v)} placeholder="Введите перевод" className="input-field" /></View>
          </View>
        ))}

        <TouchableOpacity onPress={addCardField} className="btn-secondary"><Ionicons name="ios-add" size={20} color="#FF0000" style={{ marginRight: 8 }} /> Добавить карточку</TouchableOpacity>
      </ScrollView>

      <View className="px-4 pb-6 pb-safe">
        <TouchableOpacity onPress={handleSave} disabled={saving} className="btn-primary"><Text className="text-center">{saving ? 'Сохранение...' : 'Сохранить набор'}</Text></TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// Import Alert at top
import { Alert } from 'react-native';