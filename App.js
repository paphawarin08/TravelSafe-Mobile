import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import MainScreen from './screen/MainScreen';
import SignupScreen from './screen/SignupScreen';
import LoginScreen from './screen/LoginScreen';
import LocationDetailScreen from './screen/LocationDetailScreen'; 
import CreatePostScreen from './screen/CreatePostScreen';
import SosScreen from './screen/SosScreen';
import PersonManagementScreen from './screen/PersonManagementScreen';
import PersornalRef from './screen/PersornalRef';
import ProfileEditScreen from './screen/ProfileEditScreen';
import UserPost from './screen/UsersPost';
import UserPostDetail from './screen/UsersPostDetail';
import NotificationScreen from './screen/NotificationScreen';
import ForgetPassScreen from './screen/ForgetPassScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Forget" component={ForgetPassScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Main" component={MainScreen} options={{ headerShown: false }} />
        <Stack.Screen name="LocationDetail" component={LocationDetailScreen} options={{ headerShown: false }} />
        <Stack.Screen name="CreatePostScreen" component={CreatePostScreen} options={{ headerShown: false }} />
        <Stack.Screen name="SosScreen" component={SosScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="PersonManagementScreen" component={PersonManagementScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="PersornalRef" component={PersornalRef} options={{ headerShown: false }}/>
        <Stack.Screen name="PersornalEdit" component={ProfileEditScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="UserPost" component={UserPost} options={{ headerShown: false }}/>
        <Stack.Screen name="UserPostDetail" component={UserPostDetail} options={{ headerShown: false }}/>
        <Stack.Screen name="Noti" component={NotificationScreen} options={{ headerShown: false }}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
