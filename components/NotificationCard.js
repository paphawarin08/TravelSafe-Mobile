import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

const NotificationCard = ({ item, handleDeleteNotification, handleOpenLink }) => (
    <View style={styles.card}>
        <TouchableOpacity style={styles.deleteIcon} onPress={() => handleDeleteNotification(item.id)}>
            <FontAwesome name="close" size={24} color="red" />
        </TouchableOpacity>
        <Text style={styles.cardTitle}>จาก: {item.from}</Text>
        <Text style={styles.cardText}>ถึง: {item.to}</Text>
        <Text style={styles.cardText}>ข้อความ: {item.message}</Text>
        <Text style={styles.cardText}>
            พิกัดล่าสุด:
            <Text style={{ color: 'blue' }} onPress={() => handleOpenLink(item.googleMapsUrl)}>
                {` ${item.googleMapsUrl}`}
            </Text>
        </Text>
        <Text style={styles.cardTimestamp}>เวลา: {new Date(item.timestamp.seconds * 1000).toLocaleString()}</Text>
    </View>
);

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 15,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    deleteIcon: {
        position: 'absolute',
        top: 10,
        right: 10,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    cardText: {
        fontSize: 14,
        marginTop: 5,
    },
    cardTimestamp: {
        fontSize: 12,
        marginTop: 10,
        color: '#888',
    },
});

export default NotificationCard;
