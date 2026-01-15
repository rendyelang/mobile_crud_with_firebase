import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, where } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import { Snack } from "../../types/Snack";

export const fetchSnacks = async (): Promise<Snack[]> => {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    try {
        // Try with ordering first
        const q = query(
            collection(db, "snacks"), 
            where("userId", "==", user.uid),
            orderBy("createdAt", "desc")
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data()
        } as Snack));
    } catch (error: any) {
        // Fallback if index is missing: fetch without sort, then sort in memory
        if (error.code === 'failed-precondition') {
            const q = query(
                collection(db, "snacks"), 
                where("userId", "==", user.uid)
            );
            const snapshot = await getDocs(q);
            const data = snapshot.docs.map(d => ({
                id: d.id,
                ...d.data()
            } as Snack));
            return data.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        }
        throw error;
    }
};

export const addSnack = async (name: string, description: string, rating: number): Promise<string> => {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const snackData = {
        name,
        description,
        rating,
        userId: user.uid,
        createdAt: new Date().toISOString(),
    };

    const ref = await addDoc(collection(db, "snacks"), snackData);
    return ref.id;
};

export const deleteSnack = async (id: string): Promise<void> => {
    await deleteDoc(doc(db, "snacks", id));
};

