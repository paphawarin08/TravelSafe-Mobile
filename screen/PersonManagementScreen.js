import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, StatusBar,Alert } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { auth, db } from '../firebase'; // นำเข้า auth และ db จาก firebase.js
import { collection, query, where, getDocs, addDoc, doc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

export default function PersonManagementScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [friendRequests, setFriendRequests] = useState([]);
  const [friendsList, setFriendsList] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);

  useEffect(() => {
    // ตรวจสอบว่าผู้ใช้ล็อกอินอยู่มั้ยและดึงข้อมูลต่าง ๆ
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchAvailableUsers();
        fetchFriendRequests();
        fetchFriendsList();
      }
    });

    return unsubscribe; //คลีน
  }, []);

  const fetchAvailableUsers = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const users = usersSnapshot.docs
        .filter(doc => doc.id !== currentUser.uid) // ไม่รวมผู้ใช้ปัจจุบัน
        .map(doc => ({ id: doc.id, ...doc.data() }));
      setAvailableUsers(users);
    }
  };

  const fetchFriendRequests = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      // ดึงข้อมูลผู้ใช้ปัจจุบัน
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userDocSnapshot = await getDoc(userDocRef);
      if (!userDocSnapshot.exists()) {
        console.error('ไม่พบข้อมูลผู้ใช้ปัจจุบันใน');
        return;
      }
      const userData = userDocSnapshot.data();
      const currentUserName = userData.username;

      // ดึงข้อมูลคำขอเพื่อนที่มี 'to' เป็น username ของผู้ใช้ปัจจุบัน
      const requestsSnapshot = await getDocs(query(collection(db, 'friendRequests'), where('to', '==', currentUserName)));
      const requests = await Promise.all(requestsSnapshot.docs.map(async doc => {
        const requestData = doc.data();
        // ดึงข้อมูลผู้ใช้จาก username
        const userSnapshot = await getDocs(query(collection(db, 'users'), where('username', '==', requestData.from)));
        const user = userSnapshot.docs[0]?.data(); // ดึงข้อมูล user จาก username
        return {
          id: doc.id,
          from: user ? user.username : requestData.from, // ถ้าไม่มี username ให้ใช้ username อีกอันแทน
          ...requestData
        };
      }));
      setFriendRequests(requests);
    }
  };

  const fetchFriendsList = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      try {
        // ดึงข้อมูลผู้ใช้ปัจจุบัน
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDocSnapshot = await getDoc(userDocRef);
        if (!userDocSnapshot.exists()) {
          console.error('ไม่พบข้อมูลผู้ใช้ปัจจุบันใน Firestore');
          return;
        }
        const userData = userDocSnapshot.data();
        const currentUserId = currentUser.uid;

        // ดึงข้อมูลเพื่อนที่มี 'userId' เป็น userId ของผู้ใช้ปัจจุบัน
        const friendsSnapshot = await getDocs(query(collection(db, 'friends'), where('userId', '==', currentUserId)));
        const friends = await Promise.all(friendsSnapshot.docs.map(async doc => {
          const friendData = doc.data();
          // ดึงข้อมูลผู้ใช้จาก friendId
          const userSnapshot = await getDocs(query(collection(db, 'users'), where('username', '==', friendData.friendId)));
          const user = userSnapshot.docs[0]?.data(); // ดึงข้อมูล user จาก username
          return user ? user.username : friendData.friendId; // ถ้าไม่มี username ให้ใช้ friendId แทน
        }));
        console.log('Friends list:', friends); // เพิ่มการดีบักที่นี่
        setFriendsList(friends);
      } catch (error) {
        console.error('เกิดข้อผิดพลาดในการดึงข้อมูลเพื่อน:', error);
      }
    }
  };



  const handleSendRequest = async () => {
    try {
      const currentUser = auth.currentUser;

      if (currentUser) {
        // ดึงข้อมูลผู้ใช้ปัจจุบันจาก Firestore
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDocSnapshot = await getDoc(userDocRef);

        if (userDocSnapshot.exists()) {
          const currentUserData = userDocSnapshot.data(); // ดึงข้อมูล user จาก Firestore

          if (currentUserData && currentUserData.username) {
            const userToRequestSnapshot = await getDocs(query(collection(db, 'users'), where('username', '==', searchQuery)));
            const userToRequest = userToRequestSnapshot.docs[0]?.data(); // ดึงข้อมูลของผู้ใช้ที่ต้องการส่งคำขอ

            if (userToRequest) {
              // ส่งคำขอเป็นเพื่อนลง Firestore
              await addDoc(collection(db, 'friendRequests'), {
                from: currentUserData.username, // ใช้ username แทน userId
                to: searchQuery, // ส่งเป็น username แทน userId
                status: 'pending'
              });
              Alert.alert('คำขอเพื่อนถูกส่งสำเร็จ');
            } else {
              Alert.alert('ไม่พบผู้ใช้ที่ต้องการส่งคำขอ');
            }
          } else {
            Alert.alert('ไม่พบ username ของผู้ใช้ปัจจุบัน');
          }
        } else {
          Alert.alert('ไม่พบข้อมูลผู้ใช้ปัจจุบันใน Firestore');
        }
      }
    } catch (error) {
      Alert.alert('เกิดข้อผิดพลาดในการส่งคำขอ:', error);
    }
  };




  const handleAcceptRequest = async (requestId) => {
    try {
      const currentUser = auth.currentUser;

      // ดึงข้อมูลคำขอเพื่อน
      const requestDoc = doc(db, 'friendRequests', requestId);
      const requestSnapshot = await getDoc(requestDoc);
      if (!requestSnapshot.exists()) {
        throw new Error('ไม่พบข้อมูลคำขอเพื่อน');
      }
      const requestData = requestSnapshot.data();

      // ตรวจสอบข้อมูลผู้ใช้เพื่อน
      const userSnapshot = await getDocs(query(collection(db, 'users'), where('username', '==', requestData.from)));
      if (userSnapshot.empty) {
        throw new Error('ไม่พบข้อมูลผู้ใช้เพื่อน');
      }
      const friendData = userSnapshot.docs[0].data();

      // อัปเดตสถานะคำขอเป็น 'accepted'
      await updateDoc(requestDoc, { status: 'accepted' });

      // เพิ่มข้อมูลเพื่อนใหม่เข้าไปในคอลเลกชัน 'friends'
      await addDoc(collection(db, 'friends'), {
        userId: currentUser.uid,
        friendId: requestData.from, // ใช้ userId ของเพื่อน
        friendUsername: friendData.username // เพิ่ม username ของเพื่อน
      });


      // ลบคำขอเพื่อนจากฐานข้อมูล
      await deleteDoc(requestDoc);

      // อัปเดตรายการคำขอเพื่อนใหม่
      fetchFriendRequests();
      fetchFriendsList();
    } catch (error) {
      console.error('เกิดข้อผิดพลาดในการยอมรับคำขอ:', error);
    }
  };


  const handleRejectRequest = async (requestId) => {
    try {
      // ดึงข้อมูลคำขอเพื่อน
      const requestDoc = doc(db, 'friendRequests', requestId);
      const requestSnapshot = await getDoc(requestDoc);
      if (!requestSnapshot.exists()) {
        throw new Error('ไม่พบข้อมูลคำขอเพื่อน');
      }

      // ลบคำขอเพื่อนจากฐานข้อมูล
      await deleteDoc(requestDoc);

      // อัปเดตรายการคำขอเพื่อนใหม่
      fetchFriendRequests();
    } catch (error) {
      console.error('เกิดข้อผิดพลาดในการปฏิเสธคำขอ:', error);
    }
  };


  const handleRemoveFriend = async (friendId) => {
    const currentUser = auth.currentUser;
    const snapshot = await getDocs(query(collection(db, 'friends'), where('userId', '==', currentUser.uid), where('friendId', '==', friendId)));
    snapshot.forEach(async doc => {
      await deleteDoc(doc.ref);
    });
    fetchFriendsList(); // อัปเดตรายการเพื่อนใหม่
  };


  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>จัดการคำขอ/ส่งคำขอ</Text>
      </View>

      <Text style={styles.label}>Username (ผู้ที่ต้องการส่งการแจ้งเตือน)</Text>
      <TextInput
        style={styles.input}
        placeholder="กรอกชื่อผู้ใช้"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
      <TouchableOpacity style={styles.sendButton} onPress={handleSendRequest}>
        <Text style={styles.sendButtonText}>ส่งคำขอ</Text>
      </TouchableOpacity>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>คำขอที่ได้รับ</Text>
        <FlatList
          data={friendRequests}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.requestRow}>
              <Text>{item.from}</Text>
              <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.acceptButton} onPress={() => handleAcceptRequest(item.id)}>
                  <FontAwesome name="check" size={16} color="white" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.rejectButton} onPress={() => handleRejectRequest(item.id)}>
                  <FontAwesome name="times" size={16} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ผู้ที่คุณต้องการส่งการแจ้งเตือน</Text>
        <FlatList
          data={friendsList}
          keyExtractor={item => item}
          renderItem={({ item }) => (
            <View style={styles.requestRow}>
              <Text>{item}</Text>
              <TouchableOpacity style={styles.rejectButton} onPress={() => handleRemoveFriend(item)}>
                <FontAwesome name="times" size={16} color="white" />
              </TouchableOpacity>
            </View>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: StatusBar.currentHeight + 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  label: {
    fontSize: 16,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#f4f4f4',
    borderRadius: 5,
    padding: 10,
    marginBottom: 20,
  },
  sendButton: {
    backgroundColor: '#84ad86',
    borderRadius: 5,
    padding: 15,
    alignItems: 'center',
    marginBottom: 30,
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  requestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f4f4f4',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 5,
    padding: 5,
    marginRight: 5,
  },
  rejectButton: {
    backgroundColor: '#F44336',
    borderRadius: 5,
    padding: 5,
  },
});
