import React, { useState, useEffect } from 'react';
import { View, Text, Image, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import * as ImagePicker from 'expo-image-picker';
import { auth, db } from '../firebase'; // นำเข้า auth และ db จากไฟล์ firebase.js
import { doc, setDoc, getDoc } from 'firebase/firestore';
import MapView, { Marker } from 'react-native-maps';
import Help from '../components/Help';
import * as Linking from 'expo-linking';
import { useNavigation } from '@react-navigation/native';

export default function CreatePostScreen() {
  const navigation = useNavigation();
  const [selectedImages, setSelectedImages] = useState([]); // เปลี่ยนเป็น array
  const [placeName, setPlaceName] = useState('');
  const [location, setLocation] = useState('');
  const [openingHours, setOpeningHours] = useState('');
  const [fee, setFee] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [generalInfo, setGeneralInfo] = useState('');
  const [safety1, setSafety1] = useState('');
  const [safety2, setSafety2] = useState('');
  const [map, setMap] = useState('');
  const [username, setUsername] = useState('');
  const [rating, setRating] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [helpVisible, setHelpVisible] = useState(false);


  //data fetching
  useEffect(() => {
    const fetchUserData = async () => {
      if (!auth.currentUser) {
        Alert.alert('Error', 'You need to be logged in to create a post.');
        navigation.navigate('Login');
        return;
      }

      try {
        const userDoc = doc(db, 'users', auth.currentUser.uid);
        const userSnapshot = await getDoc(userDoc);

        if (userSnapshot.exists()) {
          setUsername(userSnapshot.data().username);
        } else {
          Alert.alert('Error', 'User data not found.');
        }
      } catch (error) {
        Alert.alert('Error', error.message);
      }
    };

    fetchUserData();
  }, [navigation]);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      alert("Permission to access gallery is required!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      aspect: [4, 3],
      quality: 1,
      allowsMultipleSelection: true, // เปิดใช้งานการเลือกหลายรูป
    });

    if (!result.canceled) {
      setSelectedImages([...selectedImages, ...result.assets.map(asset => asset.uri)]);
    }
  };

  const handleDeleteImage = (index) => {
    Alert.alert(
      'Confirm Delete?',
      'แน่ใจมั้ยว่าจะเอาภาพอันนี้ออก?',
      [
        {
          text: 'ยกเลิก',
          style: 'cancel',
        },
        {
          text: 'ตกลง',
          onPress: () => {
            const updatedImages = selectedImages.filter((_, i) => i !== index);
            setSelectedImages(updatedImages);
          },
          style: 'destructive',
        },
      ],
    );
  };

  const handleSave = async () => {
    if (!auth.currentUser) {
      Alert.alert('Error', 'You need to be logged in to create a post.');
      return;
    }

    try {
      const postRef = doc(db, 'places', new Date().toISOString()); // ใช้ timestamp เป็น ID
      await setDoc(postRef, {
        name: placeName,
        location: location,
        openingHours: openingHours,
        fee: fee,
        contactInfo: contactInfo,
        generalInfo: generalInfo,
        safety1: safety1,
        safety2: safety2,
        map: map,
        images: selectedImages, // บันทึก array ของภาพหลายรูป
        rating: parseInt(rating),
        createdBy: username,
        createdAt: new Date(),
        category: selectedCategory,
        latitude: latitude, // เพิ่มลาติจูด
        longitude: longitude, // เพิ่มลองติจูด
      });

      Alert.alert('Success', 'สร้างโพสสำเร็จ!');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const openGoogleMaps = () => {
    if (latitude && longitude) {
      const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
      Linking.openURL(url);
    } else {
      Alert.alert('Error', 'Please enter valid coordinates.');
    }
  };

  const categories = ['ธรรมชาติ', 'พิพิธภัณฑ์', 'คาเฟ่', 'สวนสัตว์','วัด'];

  return (
    <ScrollView>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <FontAwesome name="arrow-left" size={24} color="black" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>สร้างโพส</Text>
          <View />
        </View>

        <ScrollView horizontal>
          {selectedImages.map((imageUri, index) => (
            <TouchableOpacity key={index} onPress={() => handleDeleteImage(index)}>
              <Image
                source={{ uri: imageUri }}
                style={styles.image}
              />
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity style={styles.button} onPress={pickImage}>
          <Text style={styles.buttonText}>เพิ่มรูปภาพ</Text>
        </TouchableOpacity>

        <View style={styles.categoryContainer}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.selectedCategory
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === category && styles.selectedCategoryText
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="ชื่อสถานที่"
          placeholderTextColor="#383838"
          value={placeName}
          onChangeText={setPlaceName}
        />
        <TextInput
          style={styles.input}
          placeholder="ที่ตั้งของสภานที่"
          placeholderTextColor="#383838"
          value={location}
          onChangeText={setLocation}
        />

        <View style={styles.FeeOpH}>
          <TextInput
            style={styles.inputOpH}
            placeholder="เวลาเปิด/ปิด"
            placeholderTextColor="#383838"
            value={openingHours}
            onChangeText={setOpeningHours}
          />
          <TextInput
            style={styles.inputFee}
            placeholder="ค่าเข้า/ค่าธรรมเนียม"
            placeholderTextColor="#383838"
            value={fee}
            onChangeText={setFee}
          />
        </View>

        <TextInput
          style={styles.input}
          placeholder="ช่องทางการติดต่อ"
          placeholderTextColor="#383838"
          value={contactInfo}
          onChangeText={setContactInfo}
        />
        <TextInput
          style={styles.inputinfo}
          placeholder="เนื้อหา"
          placeholderTextColor="#383838"
          value={generalInfo}
          onChangeText={setGeneralInfo}
          multiline
        />
        <TextInput
          style={styles.input}
          placeholder="ความปลอดภัยด้านการสภาพอากาศ"
          placeholderTextColor="#383838"
          value={safety1}
          onChangeText={setSafety1}
          multiline
        />
        <TextInput
          style={styles.input}
          placeholder="ความปลอดภัยด้านอาชญากรรม"
          placeholderTextColor="#383838"
          value={safety2}
          onChangeText={setSafety2}
          multiline
        />

        <TextInput
          style={styles.input}
          placeholder="ให้คะแนน (1-5)"
          placeholderTextColor="#383838"
          value={rating}
          onChangeText={setRating}
          keyboardType="numeric"
        />

<View style={styles.titudeContainer}>
      <TextInput
        style={styles.inputlatiLongti}
        placeholder="Latitude, Longitude"
        placeholderTextColor="#383838"
        value={latitude !== null && longitude !== null ? `${latitude}, ${longitude}` : ''}
        onChangeText={(text) => {
          const coords = text.split(',').map(coord => parseFloat(coord.trim()));
          if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
            setLatitude(coords[0]);
            setLongitude(coords[1]);
          }
        }}
        keyboardType="default"
      />

      <TouchableOpacity style={styles.helpbtn} onPress={() => setHelpVisible(true)}>
        <AntDesign name="questioncircleo" size={24} color="black" />
      </TouchableOpacity>

      {/* Pop-up component */}
      <Help visible={helpVisible} onClose={() => setHelpVisible(false)} />
    </View>

        <Text>
          {latitude !== null && longitude !== null
            ? `Latitude: ${latitude}, Longitude: ${longitude}`
            : 'Please enter coordinates'}
        </Text>

        <MapView
          style={styles.map}
          region={{
            latitude: latitude || 0, // ค่าเริ่มต้นถ้ายังไม่กรอก
            longitude: longitude || 0,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
        >
          {latitude && longitude && (
            <Marker
              coordinate={{ latitude, longitude }}
              title={placeName}
            />
          )}
        </MapView>


        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>สร้างโพส</Text>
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
  },
  image: {
    width: 400,
    height: 200,
    borderRadius: 10,
    marginRight: 10,
  },
  imageClose: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  input: {
    backgroundColor: '#afbda0',
    borderRadius: 5,
    padding: 10,
    marginVertical: 5,
  },

  inputlatiLongti: {
    flex: 1,
    padding: 10,
    backgroundColor: '#afbda0',
    borderRadius: 5,
    color: 'white',
  },
  
  inputFee: {
    width: '50%',
    backgroundColor: '#afbda0',
    borderRadius: 5,
    padding: 10,
    marginVertical: 5,
  },
  inputOpH: {
    width: '47%',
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

  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 10,
  },
  categoryButton: {
    padding: 10,
    margin: 5,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
  },
  selectedCategory: {
    backgroundColor: '#ddd',
  },
  categoryText: {
    fontSize: 16,
  },
  selectedCategoryText: {
    fontWeight: 'bold',
  },
  FeeOpH: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  map: {
    width: '100%',
    height: 300,
    borderRadius: 10,
    marginVertical: 10,
  },

  titudeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#afbda0', 
    borderRadius: 5,
    marginVertical: 5,
  },

  helpbtn: {
    marginRight: 10,
  }
});
