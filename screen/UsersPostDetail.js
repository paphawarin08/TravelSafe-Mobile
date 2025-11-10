import React, { useState, useEffect } from 'react';
import { View, Text, Image, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { doc, updateDoc, getDoc, deleteDoc } from 'firebase/firestore'; // นำเข้า updateDoc และ deleteDoc
import { db } from '../firebase'; // นำเข้า db
import { useNavigation, useRoute } from '@react-navigation/native';

export default function UserPostDetail() {
  const [placeName, setPlaceName] = useState('');
  const [location, setLocation] = useState('');
  const [openingHours, setOpeningHours] = useState('');
  const [fee, setFee] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [generalInfo, setGeneralInfo] = useState('');
  const [safety1, setSafety1] = useState('');
  const [safety2, setSafety2] = useState('');
  const [rating, setRating] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longtitude, setLongtitude] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);

  const navigation = useNavigation();
  const route = useRoute();
  const { placeId } = route.params; // รับค่า placeId จาก params

  useEffect(() => {
    const fetchPlaceData = async () => {
      if (placeId) {
        const docRef = doc(db, 'places', placeId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const placeData = docSnap.data();
          setPlaceName(placeData.name);
          setLocation(placeData.location);
          setOpeningHours(placeData.openingHours);
          setFee(placeData.fee);
          setContactInfo(placeData.contactInfo);
          setGeneralInfo(placeData.generalInfo);
          setSafety1(placeData.safety1);
          setSafety2(placeData.safety2);
          setRating(placeData.rating);
          setLatitude(placeData.latitude ? placeData.latitude.toString() : '');  // แปลงเป็น string
          setLongtitude(placeData.longitude ? placeData.longitude.toString() : '');  // แปลงเป็น string
          setSelectedImages(placeData.images || []);
        } else {
          Alert.alert('Error', 'Place data not found.');
        }
      }
    };

    fetchPlaceData();
  }, [placeId]);

  const handleSave = async () => {
    if (placeId) {
      const placeRef = doc(db, 'places', placeId);
      await updateDoc(placeRef, {
        name: placeName,
        location,
        openingHours,
        fee,
        contactInfo,
        generalInfo,
        safety1,
        safety2,
        rating,
        latitude: parseFloat(latitude),  // แปลงกลับเป็น number
        longitude: parseFloat(longtitude),  // แปลงกลับเป็น number
        images: selectedImages
      });
      Alert.alert('Success', 'อัพเดทโพสสำเร็จ!');
      navigation.goBack();
    }
  };

  

  const handleDeleteImage = (imageUri) => {
    Alert.alert(
      'Confirm Delete',
      'แน่ใจมั้ยว่าต้องการลบภาพนี้?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setSelectedImages(selectedImages.filter(uri => uri !== imageUri)); // ลบรูปภาพ
          },
        },
      ],
      { cancelable: false }
    );
  };

  const handleDelete = async () => {
    if (placeId) {
      Alert.alert(
        'Confirm Delete',
        'แน่ใจว่าจะลบโพสนี้หรือไม่?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                const placeRef = doc(db, 'places', placeId);
                await deleteDoc(placeRef);
                Alert.alert('Success', 'Post deleted successfully!');
                navigation.goBack();
              } catch (error) {
                Alert.alert('Error', `Failed to delete the post: ${error.message}`);
              }
            },
          },
        ],
        { cancelable: false }
      );
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      aspect: [4, 3],
      quality: 1,
      allowsMultipleSelection: true, // เปิดให้เลือกหลายรูป
    });
  
    if (!result.canceled) {
      const newImages = result.assets.map(asset => asset.uri); // กรณีเลือกหลายรูป
      setSelectedImages([...selectedImages, ...newImages]); // เพิ่มรูปที่เลือกใหม่เข้าไปใน state
    }
  };

  return (
    <ScrollView>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <FontAwesome name="arrow-left" size={24} color="black" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>แก้ไข</Text>
          <View />
        </View>

        <ScrollView horizontal>
          {selectedImages.map((imageUri, index) => (
            <TouchableOpacity key={index} onPress={() => handleDeleteImage(imageUri)}>
              <Image source={{ uri: imageUri }} style={styles.image} />
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity style={styles.button} onPress={pickImage}>
          <Text style={styles.buttonText}>เพิ่มรูปภาพ</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Place Name"
          placeholderTextColor="#383838"
          value={placeName}
          onChangeText={setPlaceName}
        />
        <TextInput
          style={styles.input}
          placeholder="Location"
          placeholderTextColor="#383838"
          value={location}
          onChangeText={setLocation}
        />
        <TextInput
          style={styles.input}
          placeholder="Opening Hours"
          placeholderTextColor="#383838"
          value={openingHours}
          onChangeText={setOpeningHours}
        />
        <TextInput
          style={styles.input}
          placeholder="Fee"
          placeholderTextColor="#383838"
          value={fee}
          onChangeText={setFee}
        />
        <TextInput
          style={styles.input}
          placeholder="Contact Information"
          placeholderTextColor="#383838"
          value={contactInfo}
          onChangeText={setContactInfo}
        />
        <TextInput
          style={styles.inputinfo}
          placeholder="General Information"
          placeholderTextColor="#383838"
          value={generalInfo}
          onChangeText={setGeneralInfo}
          multiline
        />
        <TextInput
          style={styles.input}
          placeholder="Safety 1"
          placeholderTextColor="#383838"
          value={safety1}
          onChangeText={setSafety1}
        />
        <TextInput
          style={styles.input}
          placeholder="Safety 2"
          placeholderTextColor="#383838"
          value={safety2}
          onChangeText={setSafety2}
        />
        <TextInput
          style={styles.input}
          placeholder="Rating (1-5)"
          placeholderTextColor="#383838"
          value={rating}
          onChangeText={setRating}
        />

        <TextInput
          style={styles.input}
          placeholder="latitude"
          placeholderTextColor="#383838"
          value={latitude}
          onChangeText={setLatitude}
        />

          
        <TextInput
          style={styles.input}
          placeholder="longtitude"
          placeholderTextColor="#383838"
          value={longtitude}
          onChangeText={setLongtitude}
        />

        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>บันทึก</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button1} onPress={handleDelete}>
          <Text style={styles.buttonText1}>ลบโพสนี้</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 35,
    backgroundColor: '#fff',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: -20,
  },
  image: {
    width: 400,
    height: 200,
    borderRadius: 10,
    marginRight: 10,
  },
  input: {
    backgroundColor: '#afbda0',
    borderRadius: 5,
    padding: 10,
    marginVertical: 5,
  },
  inputinfo: {
    height: 250,
    backgroundColor: '#afbda0',
    borderRadius: 5,
    padding: 10,
    marginVertical: 5,
  },
  button: {
    backgroundColor: '#6b8c6d',
    borderRadius: 5,
    padding: 15,
    marginTop: 20,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  button1: {
    backgroundColor: '#ff0026',
    borderRadius: 5,
    padding: 15,
    marginTop: 20,
    alignItems: 'center',
  },
  buttonText1: {
    color: '#fff',
    fontSize: 16,
  },
});
