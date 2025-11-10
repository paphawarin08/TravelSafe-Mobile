import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { auth, db } from '../firebase'; // import Firebase
import { collection, query, where, getDocs } from 'firebase/firestore';
import BottomNavigationBar from '../components/BottomNavigationBar';
import Card from '../components/Card';

const UserPost = () => {
  const [userPosts, setUserPosts] = useState([]);
  const [username, setUsername] = useState(null);
  const navigation = useNavigation();
  const isFocused = useIsFocused(); // ใช้ useIsFocused เพื่อเช็กบการโฟกัส
  const currentUser = auth.currentUser;

  const fetchUserPosts = async (username) => {
    if (username) {
      const q = query(collection(db, 'places'), where('createdBy', '==', username));
      const querySnapshot = await getDocs(q);
      const posts = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUserPosts(posts);
    }
  };

  useEffect(() => {
    const fetchUsername = async () => {
      if (currentUser) {
        const q = query(collection(db, 'users'), where('email', '==', currentUser.email));
        const querySnapshot = await getDocs(q);
        const userData = querySnapshot.docs[0]?.data();
        setUsername(userData?.username);
      }
    };

    fetchUsername();
  }, [currentUser]);

  useEffect(() => {
    if (username && isFocused) {
      fetchUserPosts(username);
    }
  }, [username, isFocused]); // เรียกใช้ fetchUserPosts ทุกครั้งที่ username หรือ isFocused เปลี่ยน

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <View style={styles.tabContainer}>
          <Text style={styles.tabText}>โพสของ - {username}</Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {userPosts.length > 0 ? (
          userPosts.map((post) => (
            <TouchableOpacity
              key={post.id}
              onPress={() => navigation.navigate('UserPostDetail', { placeId: post.id })}
            >
              <Card
                imageSrc={{ uri: post.images && post.images.length > 0 ? post.images[0] : 'default_image_url' }}
                title={post.name}
                rating={post.rating}
                createdBy={post.createdBy} // pass createdBy as a prop
                onPress={() => navigation.navigate('UserPostDetail', { placeId: post.id })}
              />
            </TouchableOpacity>
          ))
        ) : (
          <Text>No posts available</Text>
        )}
      </ScrollView>

      <BottomNavigationBar />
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
    backgroundColor: '#E0E8DB',
    padding: 10,
  },
  tabContainer: {
    flex: 1,
    flexDirection: 'row',
    marginLeft: 10,
  },
  tabText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 10,
  },
});

export default UserPost;
