import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../contexts/AuthContext";
import { Snack } from "../types/Snack";
import * as authService from "./services/authService";
import * as snackService from "./services/snackService";

// Theme Colors
const COLORS = {
  primary: '#FF6B6B',    // Warm Coral
  secondary: '#FFD93D',  // Sunny Yellow
  background: '#FAFAFA', // Off-white
  surface: '#FFFFFF',    // White
  textMain: '#2D3436',   // Soft Black
  textSub: '#636E72',    // Gray
  highlight: '#4ECDC4',  // Teal
  danger: '#FF7675'      // Soft Red
};

export default function Index() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  // State
  const [snacks, setSnacks] = useState<Snack[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState(5);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/Auth-screen/Login");
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (user) {
      loadSnacks();
    }
  }, [user]);

  const loadSnacks = async () => {
    try {
      const data = await snackService.fetchSnacks();
      setSnacks(data);
    } catch (error: any) {
      console.error("Fetch error:", error);
    }
  };

  const handleAddSnack = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter a name for your snack");
      return;
    }

    setLoading(true);
    try {
      await snackService.addSnack(name, description, rating);
      
      // Reset form
      setName("");
      setDescription("");
      setRating(5);
      setModalVisible(false);
      
      loadSnacks();
    } catch (error: any) {
      Alert.alert("Error", "Failed to save: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert("Delete", "Remove this memory?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Delete", 
        style: "destructive", 
        onPress: async () => {
          await snackService.deleteSnack(id);
          loadSnacks();
        }
      }
    ]);
  };

  const renderRating = (score: number, size = 16) => {
    return (
      <View style={{ flexDirection: 'row' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons 
            key={star} 
            name={star <= score ? "star" : "star-outline"} 
            size={size} 
            color={COLORS.secondary} 
          />
        ))}
      </View>
    );
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>SnackSnap 🍔</Text>
          <Text style={styles.subtitle}>Your food diary</Text>
        </View>
        <TouchableOpacity onPress={() => authService.signOut()} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={24} color={COLORS.textMain} />
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={snacks}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                {renderRating(item.rating)}
              </View>
              {item.description ? <Text style={styles.cardDesc}>{item.description}</Text> : null}
              <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
              <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="fast-food-outline" size={60} color={COLORS.textSub} style={{opacity: 0.3, marginBottom: 16}} />
            <Text style={styles.emptyText}>No snacks logged yet!</Text>
            <Text style={styles.emptySubText}>Tap + to add your first meal</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={32} color="#FFF" />
      </TouchableOpacity>

      {/* Add Modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="formSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Entry</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)} hitSlop={20}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>What did you eat?</Text>
            <TextInput 
              style={styles.input} 
              placeholder="e.g. Spicy Ramen" 
              placeholderTextColor="#B0B0B0"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Rate it</Text>
            <View style={styles.ratingContainer}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity key={star} onPress={() => setRating(star)} activeOpacity={0.7}>
                  <Ionicons 
                    name={star <= rating ? "star" : "star-outline"} 
                    size={36} 
                    color={COLORS.secondary} 
                  />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Thoughts? (Optional)</Text>
            <TextInput 
              style={[styles.input, styles.textArea]} 
              placeholder="It was delicious because..." 
              placeholderTextColor="#B0B0B0"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <TouchableOpacity 
              style={[styles.submitBtn, loading && { opacity: 0.7 }]} 
              onPress={handleAddSnack}
              disabled={loading}
            >
              <Text style={styles.submitBtnText}>{loading ? "Saving..." : "Save Entry"}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
    zIndex: 10,
  },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.textMain, letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: COLORS.primary, fontWeight: '600', marginTop: 2, textTransform: 'uppercase', letterSpacing: 1 },
  logoutBtn: { padding: 8, backgroundColor: '#F0F0F0', borderRadius: 12 },
  
  list: { padding: 20 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  cardContent: { padding: 20 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textMain, flex: 1, marginRight: 12 },
  cardDesc: { fontSize: 15, color: COLORS.textSub, lineHeight: 22, marginBottom: 12 },
  date: { fontSize: 12, color: '#A0A0A0', fontWeight: '500' },
  deleteBtn: { position: 'absolute', bottom: 16, right: 16, padding: 8 },
  
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  
  emptyState: { alignItems: 'center', marginTop: 120 },
  emptyText: { color: COLORS.textMain, fontSize: 18, fontWeight: '600' },
  emptySubText: { color: COLORS.textSub, fontSize: 14, marginTop: 8 },
  
  // Modal Styles
  modalContainer: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: { padding: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.surface },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textMain },
  modalCancel: { color: COLORS.textSub, fontSize: 16, fontWeight: '600' },
  
  form: { padding: 24 },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.textMain, marginBottom: 8, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { 
    backgroundColor: COLORS.surface, 
    borderRadius: 16, 
    padding: 16, 
    fontSize: 16, 
    color: COLORS.textMain,
    marginBottom: 24, 
    borderWidth: 1, 
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  textArea: { height: 120, textAlignVertical: 'top' },
  ratingContainer: { 
    flexDirection: 'row', 
    gap: 12, 
    marginBottom: 24, 
    backgroundColor: COLORS.surface, 
    padding: 16, 
    borderRadius: 16, 
    justifyContent: 'center',
    borderWidth: 1, 
    borderColor: '#E0E0E0'
  },
  submitBtn: { 
    backgroundColor: COLORS.primary, 
    padding: 18, 
    borderRadius: 16, 
    alignItems: 'center', 
    marginTop: 8,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  submitBtnText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
});
