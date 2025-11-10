import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import styles from './styles';

const Card = ({ imageSrc, title, rating, createdBy, cate ,id }) => {

  return (
    
      <View style={styles.card}>
        <Image source={imageSrc} style={styles.cardImage} />
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{title}</Text>
          <View style={styles.cardRating}>
            {[...Array(5)].map((_, i) => (
              <FontAwesome
                key={i}
                name={i < rating ? "star" : "star-o"}
                size={16}
                color="#FFD700"
              />
            ))}
          </View>

          <View style={styles.cardBynCate}>
          <Text style={styles.cardLink}>สร้างโดย {createdBy}</Text>
          <Text style={styles.cardCate}>{cate}</Text>
          </View>
        
        </View>
      </View>
  );
};

export default Card;
