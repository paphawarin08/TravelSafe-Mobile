import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Text, Modal, Pressable, Image } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { auth, db } from '../firebase'; // นำเข้า Firebase auth และ Firestore
import { doc, getDoc } from 'firebase/firestore';

export default function UserIcon() {
    const [modalVisible, setModalVisible] = useState(false);
    const [userName, setUserName] = useState('');
    const navigation = useNavigation();

    // ฟังก์ชันในการดึง username จาก Firestore
    const fetchUserName = async () => {
        const user = auth.currentUser;
        if (user) {
            const userDocRef = doc(db, 'users', user.uid); // สมมติว่าคุณเก็บข้อมูลผู้ใช้ใน collection ชื่อ 'users'
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                const userData = userDoc.data();
                setUserName(userData.username); // สมมติว่า field ใน Firestore ชื่อ 'username'
            } else {
                console.log('No such user!');
            }
        }
    };

    useEffect(() => {
        // เพิ่ม listener เพื่ออัปเดตชื่อผู้ใช้ทุกครั้งที่เข้าหน้านี้
        const unsubscribe = navigation.addListener('focus', () => {
            fetchUserName(); // ดึงข้อมูล username เมื่อเข้าสู่หน้านี้
        });

        return unsubscribe; // ล้าง listener เมื่อ component ถูกทำลาย
    }, [navigation]);

    return (
        <View style={styles.container}>
            <Image source={require('../assets/logo/logo5.png')} style={styles.logo}/>
            <TouchableOpacity onPress={() => setModalVisible(true)}>
                <FontAwesome name="user" size={40} color="#80AF81" />
            </TouchableOpacity>

            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        {/* แสดง username ของผู้ใช้ที่ดึงมาจาก Firestore */}
                        <Text style={styles.userName}>{userName ? userName : 'Loading...'}</Text>

                        <TouchableOpacity
                            onPress={() => {
                                navigation.navigate('PersornalEdit');
                                setModalVisible(false);
                            }}
                            style = {styles.btn1}
                        >
                            <Text style={styles.modalText}>จัดการผู้ใช้</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => {
                                navigation.navigate('PersornalRef');
                                setModalVisible(false);
                            }}

                            style = {styles.btn2}
                        >
                            <Text style={styles.modalText}>ดูสถานที่ชื่นชอบ/เคยไป</Text>
                        </TouchableOpacity>

                        <Pressable
                            style={[styles.button, styles.buttonClose]}
                            onPress={() => setModalVisible(false)}
                        >
                            <Text style={styles.textStyle}>Close</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingRight: 30,
        marginTop: 50,
    },
    logo: {
        width: 240,
        height: 50,
        marginLeft: 20,
        borderWidth: 2,
    },
    Text: {
        fontSize: 30,
        fontWeight: 'bold',
        paddingLeft: 20,
    },
    centeredView: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-end',
        marginTop: 50,
        marginRight: 10,
    },
    modalView: {
        backgroundColor: '#4f4f4f',
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        width: 180,
    },
    userName: {
        fontSize: 20,
        color: '#ffffff',
        marginBottom: 15,
        textAlign: 'center',
        fontWeight: '900',
    },
    modalText: {
        fontSize: 16,
        color: '#ffffff',
        
    },
    
    btn1: {
        height: 30,
        width: 100,
        marginBottom: 13,
        backgroundColor: '#5e5e5e',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    
    btn2: {
        height: 50,
        width: 100,
        marginBottom: 15,
        backgroundColor: '#5e5e5e',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },

    button: {
        marginTop: 10,
        width: 100,
        borderRadius: 20,
        padding: 10,
        elevation: 2,
    },
    buttonClose: {
        backgroundColor: '#80AF81',
    },
    textStyle: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
});
