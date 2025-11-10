import React from 'react';
import { View, TextInput } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import styles from './styles';

export default function SearchBar({ setSearchQuery }) {
  return (
    <View style={styles.searchBar}>
      <TextInput 
        style={styles.searchInput} 
        placeholder="ค้นหาด้วย ชื่อ หรือ ประเภท"
        placeholderTextColor="white"
        onChangeText={setSearchQuery}
      />
      <FontAwesome name="search" size={20} color="white" />
    </View>
  );
}
