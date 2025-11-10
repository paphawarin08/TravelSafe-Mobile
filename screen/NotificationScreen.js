import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert, Linking, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import { collection, getDocs, deleteDoc, doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import NotificationCard from '../components/NotificationCard';  // นำเข้า NotificationCard

export default function NotificationScreen() {
    const [notifications, setNotifications] = useState([]);
    const [username, setUsername] = useState('');
    const navigation = useNavigation();

    useEffect(() => {
        const fetchUsername = async () => {
            const currentUser = auth.currentUser;
            if (currentUser) {
                const userDocRef = doc(db, 'users', currentUser.uid);
                const userDoc = await getDoc(userDocRef);
                if (userDoc.exists()) {
                    const { username } = userDoc.data();
                    setUsername(username);
                } else {
                    console.log('ไม่พบเอกสารผู้ใช้');
                }
            }
        };

        fetchUsername();
    }, []);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const currentUser = auth.currentUser;
                if (currentUser && username) {
                    const notificationsSnapshot = await getDocs(collection(db, 'notifications'));
                    const fetchedNotifications = notificationsSnapshot.docs
                        .map(doc => ({
                            id: doc.id,
                            ...doc.data()
                        }))
                        .filter(notification => notification.to === username);

                    setNotifications(fetchedNotifications);
                }
            } catch (error) {
                console.error('เกิดข้อผิดพลาดในการดึงการแจ้งเตือน:', error);
            }
        };

        fetchNotifications();
    }, [username]);

    const handleDeleteNotification = async (id) => {
        try {
            await deleteDoc(doc(db, 'notifications', id));
            setNotifications(prevNotifications => prevNotifications.filter(notification => notification.id !== id));
            Alert.alert('สำเร็จ', 'การแจ้งเตือนถูกลบเรียบร้อยแล้ว!');
        } catch (error) {
            console.error('เกิดข้อผิดพลาดในการลบการแจ้งเตือน:', error);
            Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถลบการแจ้งเตือนได้');
        }
    };

    const handleOpenLink = (url) => {
        Linking.openURL(url).catch(err => console.error("ไม่สามารถเปิดลิงก์ได้:", err));
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <FontAwesome name="arrow-left" size={24} color="black" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
                <View />
            </View>
            <FlatList
                data={notifications}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <NotificationCard 
                        item={item} 
                        handleDeleteNotification={handleDeleteNotification} 
                        handleOpenLink={handleOpenLink} 
                    />
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>ไม่มีการแจ้งเตือน</Text>}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 10,
        paddingTop: StatusBar.currentHeight,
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
    emptyText: {
        fontSize: 16,
        textAlign: 'center',
        marginTop: 20,
        color: '#888',
    },
});
