import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import styles from './styles';

const BottomNavigationBar = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.bottomNav}>
       <TouchableOpacity onPress={() => navigation.navigate('Main')}>
        <FontAwesome name="home" size={30} color="white" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.createPost} onPress={() => navigation.navigate('CreatePostScreen')}>
        <FontAwesome name="plus-circle" size={50} color="white" />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('SosScreen')}>
        <FontAwesome name="exclamation-circle" size={30} color="white" />
      </TouchableOpacity>
    </View>
  );
};

export default BottomNavigationBar;
