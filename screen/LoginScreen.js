import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ImageBackground } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase'; // นำเข้า auth จากไฟล์ firebase.js ที่คุณได้ตั้งค่าไว้

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;
        console.log('User logged in: ', user);
        Alert.alert('Success', 'Logged in สำเร็จ!');
        navigation.navigate('Main');
      })
      .catch((error) => {
        const errorMessage = error.message;
        Alert.alert('Error', errorMessage);
      });
  };

  return (
    <ImageBackground 
      source={require('../assets/login/loginBG.png')} // นำเข้าภาพที่ต้องการใช้
      style={styles.background}
    >
      <View style={styles.container}>


        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

<TouchableOpacity onPress={() => navigation.navigate('Forget')}>
        <Text style={styles.linkText}>ลืมรหัสผ่าน</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Log In</Text>
        </TouchableOpacity>

        <Text style={styles.orText}>or</Text>

        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={styles.linkText}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover', // ทำให้ภาพขยายตามหน้าจอ
  },
  container: {
    flex: 1, // เพิ่มความทึบเพื่อให้ตัวหนังสืออ่านง่ายขึ้น
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 70,
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  welcomeText: {
    fontSize: 16,
    marginVertical: 10,
    color: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  input: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 25,
    marginVertical: 10,
  },
  button: {
    width: '80%',
    backgroundColor: '#5C755E',
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginVertical: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  orText: {
    marginVertical: 10,
    color: '#fff',
  },
  linkText: {
    color: '#fff',
  },
});
