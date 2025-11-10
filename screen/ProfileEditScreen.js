import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, StatusBar, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { getDoc, doc, updateDoc, getDocs, collection, query, where } from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth'; // นำเข้า sendPasswordResetEmail
import { signOut } from 'firebase/auth'; // นำเข้า signOut
import { db } from '../firebase';
import { auth } from '../firebase';

const ProfileEditScreen = () => {
  const navigation = useNavigation();
  const [username, setUsername] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState(''); 

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userId = auth.currentUser.uid;
        const docRef = doc(db, 'users', userId);
        const userDoc = await getDoc(docRef);

        if (userDoc.exists()) {
          setUsername(userDoc.data().username);
          setNewUsername(userDoc.data().username);
        }
      } catch (error) {
        console.error('Error fetching user data: ', error);
      }
    };

    fetchUserData();
  }, []);

  const forgotPassword = () => {
    sendPasswordResetEmail(auth, email)
      .then(() => {
        alert('ดำเนินการเสร็จสิ้น โปรดตรวจสอบที่อีเมลของท่าน');
        Keyboard.dismiss(); // ปิดคีย์บอร์ดหลังดำเนินการเสร็จ
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        alert(errorCode + ": " + errorMessage);
      });
  };

  const Logout = async () => {
    signOut(auth)
      .then(() => {
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] }); // รีเซ็ตการนำทางไปยังหน้าล็อกอิน
      })
      .catch((error) => {
        alert('เกิดข้อผิดพลาดในการออกจากระบบ: ' + error.message);
      });
  };

  const confirmLogout = () => {
    Alert.alert(
      'ยืนยันการออกจากระบบ',
      'คุณแน่ใจหรือไม่ว่าต้องการออกจากระบบ?',
      [
        {
          text: 'ยกเลิก',
          onPress: () => console.log('Cancel Pressed'),
          style: 'cancel', // ปุ่มยกเลิก
        },
        { text: 'ออกจากระบบ', onPress: Logout } // ปุ่มยืนยันการออกจากระบบ
      ],
      { cancelable: false } // ต้องกดปุ่มใดปุ่มหนึ่งถึงจะปิด Alert
    );
  };

  const checkUsernameExists = async (newUsername) => {
    const q = query(collection(db, 'users'), where('username', '==', newUsername));
    const querySnapshot = await getDocs(q);
  
    return !querySnapshot.empty; // คืนค่า true ถ้าเจอ username ที่มีอยู่แล้ว
  };

  const handleUpdateUsername = async () => {
  if (newUsername === username) {
    alert('ชื่อผู้ใช้นี้เป็นชื่อปัจจุบันของคุณอยู่แล้ว');
    return;
  }

  setLoading(true);
  try {
    const usernameExists = await checkUsernameExists(newUsername);

    if (usernameExists) {
      alert('มีชื่อผู้ใช้นี้แล้ว กรุณาเลือกชื่ออื่น');
    } else {
      const userId = auth.currentUser.uid;
      const docRef = doc(db, 'users', userId);

      await updateDoc(docRef, {
        username: newUsername,
      });

      setUsername(newUsername);
      alert('อัปเดตชื่อผู้ใช้สำเร็จ!');
    }
  } catch (error) {
    console.error('Error updating username: ', error);
    alert('เกิดข้อผิดพลาดในการอัปเดต');
  }
  setLoading(false);
};

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>จัดการข้อมูลส่วนตัว</Text>
      </View>

      <View style={styles.infoSection1}>
    
      <Text style={styles.sectionTitle}>จัดการโพส</Text>
      <Text style={styles.inputLabel}>สามารถจัดการโพสของท่านได้ที่นี่</Text>
        <TouchableOpacity style={styles.changePhotoButton} onPress={() => navigation.navigate('UserPost')}>
          <Text style={styles.changePhotoText}>โพสของฉัน   <FontAwesome name="arrow-right" size={15} color="white" /></Text>
        </TouchableOpacity>
      
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>ข้อมูลทั่วไป</Text>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>ชื่อผู้ใช้ - username</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={newUsername}
              onChangeText={setNewUsername}
            />
            <TouchableOpacity
              style={styles.editButton}
              onPress={handleUpdateUsername}
              disabled={loading}
            >
              <Text style={styles.editButtonText}>
                {loading ? 'กำลังอัปเดต...' : 'แก้ไขชื่อ'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      

      <View style={styles.passwordSection}>
        <Text style={styles.sectionTitle}>เปลี่ยนรหัสผ่าน</Text>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Email</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail} // ผูก email state กับ TextInput
              placeholder="ใส่ Email ของคุณ"
              keyboardType="email-address"
            />
            <TouchableOpacity style={styles.sendButton} onPress={forgotPassword}>
              <Text style={styles.sendButtonText}>ส่ง</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.helperText}>
          ใส่ e-mail ของท่านและทำตามขั้นตอนที่ได้ให้เพื่อเปลี่ยนแปลงรหัสผ่านในกล่องข้อความ email
        </Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
        <Text style={styles.logoutButtonText}>LOGOUT</Text>
      </TouchableOpacity>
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
    padding: 10,
    backgroundColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 10,
  },
  backButtonText: {
    fontSize: 24,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  profileSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#d0d0d0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    backgroundColor: '#a0a0a0',
    borderRadius: 50,
  },
  changePhotoButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#4a6d4a',
    borderRadius: 5,
    width: 110,
  },
  changePhotoText: {
    color: 'white',
    
  },
  infoSection: {
    margin: 20,
    top: 20,
  },
  infoSection1: {
    margin: 20,
    top: 20,
  },
  passwordSection: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  inputContainer: {
    marginBottom: 15,
  },
  inputLabel: {
    marginBottom: 5,
  },
  inputWrapper: {
    flexDirection: 'row',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    backgroundColor: 'white',
  },
  editButton: {
    backgroundColor: '#4a6d4a',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    borderRadius: 5,
    marginLeft: 10,
  },
  editButtonText: {
    color: 'white',
  },
  sendButton: {
    backgroundColor: '#4a6d4a',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    borderRadius: 5,
    marginLeft: 10,
    width: 70,
  },
  sendButtonText: {
    color: 'white',
  },
  helperText: {
    fontSize: 12,
    color: '#666',
  },
  logoutButton: {
    backgroundColor: 'red',
    padding: 15,
    alignItems: 'center',
    marginHorizontal: 20,
    borderRadius: 5,
    position: 'absolute', // Added for absolute positioning
    bottom: 20, // Adjusted to place button at the bottom
    left: 0,
    right: 0,
  },
  logoutButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default ProfileEditScreen;