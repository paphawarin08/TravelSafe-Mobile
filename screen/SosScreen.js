import React, { useState, useEffect } from 'react';
import { View, Text,TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import Ionicons from '@expo/vector-icons/Ionicons';
import BottomNavigationBar from '../components/BottomNavigationBar';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { collection, addDoc, getDocs, doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Picker } from '@react-native-picker/picker'; // นำเข้า Picker

export default function SosScreen() {
    const navigation = useNavigation();
    const [selectedUser, setSelectedUser] = useState('');
    const [friendsList, setFriendsList] = useState([]);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchFriendsList = async () => {
            const currentUser = auth.currentUser;
            if (currentUser) {
                try {
                    const friendsSnapshot = await getDocs(collection(db, 'friends'));
                    // ดึงข้อมูล friendUsername แทน username
                    const friends = friendsSnapshot.docs
                        .filter(doc => doc.data().userId === currentUser.uid) // เฉพาะเพื่อนของผู้ใช้ปัจจุบัน
                        .map(doc => doc.data().friendUsername);

                    setFriendsList(friends);
                } catch (error) {
                    console.error('เกิดข้อผิดพลาดในการดึงรายชื่อเพื่อน:', error);
                }
            }
        };

        fetchFriendsList();
    }, []);


    const sendLocation = async () => {
        try {
            const userId = auth.currentUser?.uid;
            const userDocRef = doc(db, 'users', userId);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
                const { username } = userDoc.data();
                console.log("Current user's username: ", username);

                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    Alert.alert('การอนุญาตถูกปฏิเสธ', 'ไม่สามารถเข้าถึงตำแหน่งของคุณได้');
                    return;
                }

                let location = await Location.getCurrentPositionAsync({});
                const { latitude, longitude } = location.coords;

                const googleMapsUrl = `https://www.google.com/maps/place/${latitude},${longitude}/@${latitude},${longitude},17z`;

                // เพิ่มเอกสารแจ้งเตือนไปยัง Firebase Firestore
                await addDoc(collection(db, 'notifications'), {
                    from: username || 'Unknown',
                    to: selectedUser,
                    googleMapsUrl,
                    message,  // เพิ่มข้อความที่กรอก
                    timestamp: new Date(),
                });

                Alert.alert('สำเร็จ', 'พิกัดและข้อความถูกส่งเรียบร้อยแล้ว!');
            } else {
                console.log('ไม่พบเอกสารผู้ใช้');
            }
        } catch (error) {
            console.error('เกิดข้อผิดพลาดในการส่งพิกัด:', error);
            Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถส่งพิกัดได้');
        }
    };


    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.mapIcon} onPress={() => navigation.navigate('Noti')}>
                <Ionicons name="notifications-circle-outline" size={40} color="red" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.cogIcon} onPress={() => navigation.navigate('PersonManagementScreen')}>
                <FontAwesome name="cog" size={30} color="#80AF81" />
            </TouchableOpacity>

            <View style={styles.center}>
                <FontAwesome name="exclamation-circle" size={24} color="#ff3333" style={styles.sosIcon} />
                <Text style={styles.title}>เลือกคนที่จะส่งการแจ้งเตือน</Text>

                {/* ใช้ Picker แทน Dropdown */}
                <Picker
                    selectedValue={selectedUser}
                    style={styles.picker}
                    onValueChange={(itemValue) => setSelectedUser(itemValue)}
                >
                    <Picker.Item label="เลือกเพื่อน" value="" />
                    {friendsList.map((friend, index) => (
                        <Picker.Item label={friend} value={friend} key={index} />
                    ))}
                </Picker>

                <TextInput
                    style={styles.input}
                    placeholder="กรอกข้อความที่ต้องการส่ง"
                    value={message}  // ตั้งค่า value ของ TextInput
                    onChangeText={setMessage}  // อัปเดต state เมื่อข้อความเปลี่ยน
                />

                <TouchableOpacity style={styles.sendButton} onPress={sendLocation}>
                    <Text style={styles.sendButtonText}>send!</Text>
                </TouchableOpacity>
            </View>

            <BottomNavigationBar />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        marginTop: 30,
    },
    mapIcon: {
        position: 'absolute',
        top: 40,
        left: 20,
    },
    cogIcon: {
        position: 'absolute',
        top: 40,
        right: 30,
    },
    notiIcon: {
        position: 'absolute',
        bottom: 100,
        right: 30,
    },
    sosIcon: {
        fontSize: 100,
        color: 'red',
        marginBottom: 20,
    },
    title: {
        fontSize: 18,
        marginBottom: 20,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    picker: {
        height: 50,
        width: 200,
        marginBottom: 20,

    },
    input: {
        width: 250,
        backgroundColor: '#D6EFD8',
        borderRadius: 5,
        padding: 10,
        marginBottom: 20,
      },
    sendButton: {
        backgroundColor: '#A2C3A4',
        borderRadius: 100,
        width: 150,
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonText: {
        fontSize: 24,
        color: '#fff',
    },
});
