import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, ScrollView, Text, TouchableOpacity } from 'react-native';
import SearchBar from '../components/SearchBar';
import Card from '../components/Card';
import BottomNavigationBar from '../components/BottomNavigationBar';
import UserIcon from '../components/UserIcon';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase'; 
import { useIsFocused } from '@react-navigation/native';

export default function MainScreen({ navigation }) {
  const [places, setPlaces] = useState([]);
  const [filteredPlaces, setFilteredPlaces] = useState([]); 
  const [searchQuery, setSearchQuery] = useState(''); 
  const isFocused = useIsFocused(); 

 //data fetching
  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'places'));
        const placesList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPlaces(placesList);
        setFilteredPlaces(placesList); 
      } catch (error) {
        console.error("Error fetching places: ", error);
      }
    };

    if (isFocused) {
      fetchPlaces();
    }
  }, [isFocused]);

  useEffect(() => {
    const filtered = places.filter(place => 
      (place.name && place.name.toLowerCase().includes(searchQuery.toLowerCase())) || 
      (place.category && place.category.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    setFilteredPlaces(filtered);
  }, [searchQuery, places]);
  

  return (
    <View style={styles.container}>
      <UserIcon />
      <SearchBar setSearchQuery={setSearchQuery} /> 
      <ScrollView contentContainerStyle={styles.scrollContainer} >
        {filteredPlaces.length > 0 ? (
          filteredPlaces.map((place) => (
            <TouchableOpacity
              key={place.id}
              onPress={() => navigation.navigate('LocationDetail', { placeId: place.id })}
            >
              <Card
                imageSrc={{ uri: place.images && place.images.length > 0 ? place.images[0] : 'default_image_url' }} // ใช้ภาพที่ index 0
                title={place.name}
                rating={place.rating}
                createdBy={place.createdBy}
                cate={place.category} 
                onPress={() => navigation.navigate('LocationDetail', { placeId: place.id })}
              />
            </TouchableOpacity>
          ))
        ) : (
          <Text>No places available</Text>
        )}
      </ScrollView>
      <BottomNavigationBar />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    justifyContent: 'space-between',
    paddingTop: StatusBar.currentHeight,
  },
  scrollContainer: {
    paddingHorizontal: 20,
  },
});
