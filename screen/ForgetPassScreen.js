import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Keyboard, Alert, ImageBackground } from 'react-native';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase'; // นำเข้า auth จาก firebase.js
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function ForgetPassScreen() {
  const [email, setEmail] = useState("");
  const navigation = useNavigation(); // ใช้ navigation สำหรับการกลับหน้าก่อนหน้า

  const forgotPassword = () => {
    if (!email) {
      Alert.alert("Error", "กรุณากรอกอีเมล");
      return;
    }

    sendPasswordResetEmail(auth, email)
      .then(() => {
        Alert.alert("สำเร็จ", "ดำเนินการเสร็จสิ้น โปรดตรวจสอบที่อีเมลของท่าน");
        Keyboard.dismiss(); // ปิดคีย์บอร์ดหลังจากเสร็จสิ้น
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        Alert.alert("Error", `${errorCode}: ${errorMessage}`);
      });
  };

  return (
    <ImageBackground source={require('../assets/login/loginBG.png')} style={styles.background}>
      <View style={styles.container}>
        {/* ปุ่มย้อนกลับ */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={24} color="white" />
        </TouchableOpacity>

        <Text style={styles.title}>ลืมรหัสผ่าน</Text>
        <TextInput
          style={styles.input}
          placeholder="กรอกอีเมลของคุณ"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.button} onPress={forgotPassword}>
          <Text style={styles.buttonText}>รีเซ็ตรหัสผ่าน</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  input: {
    width: '80%',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 25,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    width: '80%',
    backgroundColor: '#5C755E',
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
});
