import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar, Image } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { doc, getDoc, updateDoc, arrayRemove } from 'firebase/firestore';
import { db, auth } from '../firebase'; // นำเข้า db และ auth จากไฟล์ firebase.js
import BottomNavigationBar from '../components/BottomNavigationBar';

const PersornalRef = () => {
  const [activeTab, setActiveTab] = useState('interested');
  const [places, setPlaces] = useState([]);
  const navigation = useNavigation();

  // ดึงข้อมูลสถานที่ที่สนใจหรือเคยไป
  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const userRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const placeIds = activeTab === 'interested' ? userData.interestedPlaces : userData.visitedPlaces;
            const placeDocs = await Promise.all(
              placeIds.map(id => getDoc(doc(db, 'places', id)))
            );
            const placesData = placeDocs.map(doc => ({ id: doc.id, ...doc.data() }));
            setPlaces(placesData);
          } else {
            console.log('No such document!');
          }
        }
      } catch (error) {
        console.error("Error fetching places: ", error);
      }
    };

    fetchPlaces();
  }, [activeTab]);

  const removePlace = async (placeId) => {
    try {
      const user = auth.currentUser;
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, {
          [activeTab === 'interested' ? 'interestedPlaces' : 'visitedPlaces']: arrayRemove(placeId)
        });
        setPlaces(prevPlaces => prevPlaces.filter(place => place.id !== placeId));
        alert('ลบสถานที่เรียบร้อยแล้ว');
      } else {
        alert('กรุณาล็อกอินเพื่อทำการลบสถานที่');
      }
    } catch (error) {
      console.error('Error removing place: ', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab1, activeTab === 'interested' && styles.activeTab]}
            onPress={() => setActiveTab('interested')}
          >
            <Text style={styles.tabText}>ที่สนใจ</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab2, activeTab === 'visited' && styles.activeTab]}
            onPress={() => setActiveTab('visited')}
          >
            <Text style={styles.tabText}>ที่เคยไป</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.contentTitle}>
          {activeTab === 'interested' ? 'สถานที่ท่องเที่ยวที่สนใจ' : 'สถานที่ท่องเที่ยวที่เคยไป'}
        </Text>
        <ScrollView>
          {places.length > 0 ? (
            places.map((place) => (
              <View key={place.id} style={styles.placeCard}>
                <Image
                  source={{ uri: place.images && place.images.length > 0 ? place.images[0] : 'default_image_url' }}
                  style={styles.placeImage}
                />

                <Text style={styles.placeTitle}>{place.name}</Text>
                <Text>{place.location}</Text>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => removePlace(place.id)}
                >
                  <FontAwesome name="trash-o" size={20} color="red" />
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <Text>ยังไม่มีข้อมูล</Text>
          )}
        </ScrollView>
      </View>

      <BottomNavigationBar />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingTop: StatusBar.currentHeight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0E8DB',
    padding: 10,
  },
  tabContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  tab1: {
    flex: 3,
    alignItems: 'center',
    padding: 10,
    marginLeft: 30,
  },
  tab2: {
    flex: 3,
    alignItems: 'center',
    padding: 10,
    marginRight: 30,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: 'green',
  },
  tabText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 10,
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center'
  },
  placeCard: {
    backgroundColor: '#fff',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  placeImage: {
    width: '100%',
    height: 150,
    borderRadius: 5,
  },
  placeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButton: {
    marginTop: 10,
    alignItems: 'flex-end',
  },
});

export default PersornalRef;
