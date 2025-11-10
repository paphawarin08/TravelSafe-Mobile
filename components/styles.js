import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    backgroundColor: '#80AF81',
    padding: 10,
    borderRadius: 10,
    margin: 20,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    fontSize: 18,
    paddingRight: 10,
    
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#80AF81',
    overflow: 'hidden',
    marginBottom: 15,
    elevation: 2,
  },
  cardImage: {
    width: '100%',
    height: 200,
  },
  cardContent: {
    padding: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  cardRating: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  cardBynCate: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },  
  cardLink: {
    color: '#0000FF',
  },
  cardCate: {
    color: '#383837',
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#80AF81',
    padding: 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },


  createPost: {
    bottom: 25,
    marginBottom: -40,
    backgroundColor: '#508D4E',
    borderRadius: 100,
    width: 75, // ปรับความกว้างตามที่ต้องการ
    height: 75, // ปรับความสูงตามที่ต้องการ
    justifyContent: 'center', // จัดกลางในแนวตั้ง
    alignItems: 'center', // จัดกลางในแนวนอน
    // ทำให้สามารถจัดตำแหน่งได้
  },
});
