import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useSets } from '@/store/setsStore';
import { useFolders } from '@/store/foldersStore';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { database } from '@/db/database';

export default function SetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sets, loadSets, updateSet, deleteSet, addCard, updateCard, deleteCard } = useSets();
  const { folders } = useFolders();
  
  const [set, setSet] = useState<any>(null);
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const setsCollection = database.get('sets');
        const foundSet = await setsCollection.find(id);
        const foundCards = await foundSet.cards.fetch();
        const sortedCards = foundCards.sort((a, b) => a.order - b.order);
        setSet(foundSet);
        setCards(sortedCards);
        setEditName(foundSet.name);
      } catch (error) { console.error('Load set error:', error); }
      finally { setLoading(false); }
    };
    loadData();
  }, [id]);

  const handleDeleteSet = () => Alert.alert('Удалить набор?', `"${set?.name}" будет удалён навсегда.`, [
    { text: 'Отмена', style: 'cancel' },
    { text: 'Удалить', style: 'destructive', onPress: () => { deleteSet(id); router.back(); } },
  ]);

  const handleSaveName = async () => { if (!editName.trim()) return; await updateSet(id, { name: editName }); setSet(prev => ({ ...prev, name: editName })); setEditing(false); };

  const handleAddCard = async () => { const word = prompt('Слово:'); if (!word) return; const definition = prompt('Перевод:'); if (!definition) return; await addCard(id, word, definition); const setsCollection = database.get('sets'); const foundSet = await setsCollection.find(id); const foundCards = await foundSet.cards.fetch(); setCards(foundCards.sort((a, b) => a.order - b.order)); };

  if (loading) return <View className="flex-1 items-center justify-center"><Text>Загрузка...</Text></View>;
  if (!set) return <View className="flex-1 items-center justify-center"><Text>Набор не найден</Text></View>;

  return (
    <View className="flex-1 bg-white">
      <View className="px-4 py-4 border-b border-border flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()} className="p-2"><Ionicons name="ios-arrow-back" size={28} color="#FF0000" /></TouchableOpacity>
        {editing ? (
          <View className="flex-1 px-4"><TextInput value={editName} onChangeText={setEditName} className="input-field text-lg font-bold" onSubmitEditing={handleSaveName} /></View>
        ) : (
          <Text className="text-xl font-bold text-black flex-1 text-center" onPress={() => setEditing(true)}>{set.name}</Text>
        )}
        <View className="flex-row items-center gap-2">
          {editing ? (
            <TouchableOpacity onPress={handleSaveName} className="p-2"><Ionicons name="ios-checkmark" size={24} color="#FF0000" /></TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity onPress={handleAddCard} className="p-2"><Ionicons name="ios-add" size={24} color="#FF0000" /></TouchableOpacity>
              <TouchableOpacity onPress={handleDeleteSet} className="p-2"><Ionicons name="ios-trash" size={24} color="#FF0000" /></TouchableOpacity>
            </>
          )}
        </View>
      </View>

      <View className="px-4 py-2 flex-row items-center gap-4 text-sm text-gray-600">
        <Text>{set.language}</Text><Ionicons name="ios-arrow-forward" size={18} color="#FF0000" /><Text>{set.targetLanguage}</Text><Text>• {cards.length} карточек</Text>
      </View>

      <View className="px-4 py-4 flex-row gap-3">
        <TouchableOpacity onPress={() => router.push(`/study/flashcards/${id}`)} className="btn-primary flex-1"><Text className="text-center">Карточки</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => router.push(`/study/learn/${id}`)} className="btn-secondary flex-1"><Text className="text-center">Заучивание</Text></TouchableOpacity>
      </View>

      <FlatList data={cards} keyExtractor={c => c.id} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        ListEmptyComponent={<View className="items-center py-12"><Text className="text-gray-500 mb-2">Карточек пока нет</Text><TouchableOpacity onPress={handleAddCard} className="btn-primary w-64"><Text className="text-center">Добавить первую</Text></TouchableOpacity></View>}
        renderItem={({ item }) => (
          <TouchableOpacity onLongPress={() => Alert.alert('Удалить карточку?', `"${item.word}" — "${item.definition}"`, [{ text: 'Отмена', style: 'cancel' }, { text: 'Удалить', style: 'destructive', onPress: () => { deleteCard(item.id); setCards(prev => prev.filter(c => c.id !== item.id)); } }])} className="card mb-3">
            <View className="flex-row justify-between items-start">
              <View className="flex-1"><Text className="text-lg font-medium text-black">{item.word}</Text><Text className="text-gray-600 mt-1">{item.definition}</Text></View>
              <Ionicons name="ios-chevron-forward" size={24} color="#999" />
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}