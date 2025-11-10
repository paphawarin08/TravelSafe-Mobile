import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Modal, View, Text, Button, StyleSheet, Image, Touchable } from 'react-native';

const Help = ({ visible, onClose }) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
        <Image
            source={require('../assets/media/help.jpg')} 
            style={styles.image}
            resizeMode="contain"
          />

          <Text style={styles.modalText}>วิธีการหาละติจูดและลองจิจูดจาก Google Maps:</Text>
          <Text style={styles.helpText}>1. เปิดแอป Google Maps บนโทรศัพท์</Text>
          <Text style={styles.helpText}>2. แตะค้างที่ตำแหน่งบนแผนที่ที่คุณต้องการ</Text>
          <Text style={styles.helpText}>3. ลากหน้าจอขึ้นมาด้านล่างเพื่อดูพิกัด</Text>
          <Text style={styles.helpText}>4. ค่าละติจูดและลองจิจูดจะปรากฏขึ้น เช่น "41.40338, 2.17403"</Text>
          
          
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Text style={styles.closeText}>ปิด</Text>
        </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 18,
  },
  helpText: {
    marginBottom: 10,
    textAlign: 'left',
    fontSize: 14,
  },
  image: {
    width: 300,
    height: 300,
    marginBottom: 15,
  },
  closeBtn: {
    width: 150,
    height:30,
    backgroundColor: '#6b8c6d',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    
  },
  closeText: {
   color: 'white',
  },
});

export default Help;
