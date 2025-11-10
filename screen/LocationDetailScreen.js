import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { doc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { auth } from '../firebase';
import MapView, { Marker } from 'react-native-maps';

export default function LocationDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { placeId } = route.params;
  const [place, setPlace] = useState(null);

  const addToInterested = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, {
          interestedPlaces: arrayUnion(placeId)
        });
        alert('บันทึกสถานที่ที่สนใจเรียบร้อยแล้ว');
      } else {
        alert('กรุณาล็อกอินเพื่อบันทึกสถานที่');
      }
    } catch (error) {
      console.error('Error updating interested places: ', error);
    }
  };

  const addToVisited = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, {
          visitedPlaces: arrayUnion(placeId)
        });
        alert('บันทึกสถานที่ที่เคยไปเรียบร้อยแล้ว');
      } else {
        alert('กรุณาล็อกอินเพื่อบันทึกสถานที่');
      }
    } catch (error) {
      console.error('Error updating visited places: ', error);
    }
  };

  //data fetching
  useEffect(() => {
    console.log('placeId:', placeId);
    const fetchPlace = async () => {
      try {
        const placeDoc = doc(db, 'places', placeId);
        const docSnap = await getDoc(placeDoc);
        if (docSnap.exists()) {
          setPlace(docSnap.data());
        } else {
          console.log('No such document!');
        }
      } catch (error) {
        console.error("Error fetching place details: ", error);
      }
    };

    fetchPlace();
  }, [placeId]);

  if (!place) {
    return <Text styles={styles.loading}>Loading...</Text>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={24} color="black" />
        </TouchableOpacity>

        <View style={styles.toprighticons}>
          <TouchableOpacity onPress={addToInterested}>
            <FontAwesome name="heart-o" size={24} color="red" />
          </TouchableOpacity>

          <TouchableOpacity onPress={addToVisited}>
            <FontAwesome name="check-square-o" size={27} color="black" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView>
        {/* Section แสดงภาพแบบแนวนอน */}
        <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
          <View style={styles.imageContainer}>
            {place.images && place.images.map((imageUri, index) => (
              <Image
                key={index}
                source={{ uri: imageUri }}
                style={styles.horizontalImage} // ใช้สไตล์สำหรับภาพแนวนอน
              />
            ))}
          </View>
        </ScrollView>

        <Text style={styles.title}>{place.name}</Text>

        <Text style={styles.text}>
          <Text style={styles.boldText}>ประเภท: </Text>
          {place.category}
        </Text>

        <Text style={styles.text}>
          <Text style={styles.boldText}>ที่ตั้ง: </Text>
          {place.location}
        </Text>

        <Text style={styles.text}>
          <Text style={styles.boldText}>เวลาเปิด-ปิด: </Text>
          {place.openingHours}
        </Text>

        <Text style={styles.text}>
          <Text style={styles.boldText}>ค่าธรรมเนียม: </Text>
          {place.fee}
        </Text>

        <Text style={styles.text}>
          <Text style={styles.boldText}>ข้อมูลติดต่อ: </Text>
          {place.contactInfo}
        </Text>

        <View style={styles.divider}></View>

        <Text style={styles.text}>
          <Text style={styles.boldText}>ข้อมูลทั่วไป: </Text>
          {place.generalInfo}
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>
              <Text style={styles.boldText}>ความปลอดภัยด้านการสภาพอากาศ: </Text>
              {place.safety1}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>
              <Text style={styles.boldText}>ความปลอดภัยด้านอาชญากรรม: </Text>
              {place.safety2}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardRating}>
          <Text>คะแนนของสถานที่นี้คือ : </Text>
          {[...Array(5)].map((_, i) => (
            <FontAwesome
              key={i}
              name={i < place.rating ? "star" : "star-o"}
              size={16}
              color="#FFD700"
            />
          ))}
        </View>

        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: place.latitude,
              longitude: place.longitude,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }}
          >
            <Marker
              coordinate={{
                latitude: place.latitude,
                longitude: place.longitude,
              }}
              title={place.name}
            />
          </MapView>
        </View>

        <Text style={styles.text}>เขียนโดย: {place.createdBy}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 35,
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  toprighticons: {
    flexDirection: 'row',
    gap: 20,
  },
  horizontalImage: { // สไตล์ใหม่สำหรับการแสดงรูปภาพในแนวนอน
    width: 400,
    height: 200,
    borderRadius: 10,
    marginRight: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  text: {
    fontSize: 16,
    marginVertical: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#000',
    marginVertical: 20,
  },
  buttonContainer: {
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#548057',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  mapContainer: {
    height: 200,
    borderRadius: 10,
    overflow: 'hidden',
    marginVertical: 10,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  cardRating: {
    flexDirection: 'row',
    marginBottom: 5,
    marginTop: -20,
  },
  imageContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  boldText: {
    fontWeight: 'bold',
  },
});
