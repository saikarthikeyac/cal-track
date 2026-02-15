import { db } from "@/config/firebaseConfig";
import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    increment,
    query,
    serverTimestamp,
    setDoc,
    where
} from "firebase/firestore";

// ... (interfaces remain same)

// ...

// (Removed standalone function)

export interface UserData {
    uid: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
    photoUrl?: string | null;
    gender?: 'male' | 'female';
    goal?: 'lose' | 'gain' | 'maintain';
    workoutFrequency?: '2-3' | '3-4' | '5-6';
    birthday?: string;
    height?: {
        ft: string;
        cm: string;
    };
    weight?: {
        kg: string;
        lbs: string;
    };
    onboardingComplete?: boolean;
    nutritionPlan?: NutritionPlan;
    createdAt?: any;
    updatedAt?: any;
}

export interface NutritionPlan {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    water: number;
    fitnessGoal: string;
    workoutPlan: string;
    generatedAt: any;
}

export interface FoodLog {
    id?: string;
    name: string;
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
    date: string; // YYYY-MM-DD
    type?: 'food' | 'exercise';
    createdAt: number;
}

// Standalone functions (Legacy support for Auth/Onboarding)
export const saveUserToFirestore = async (userData: UserData) => {
    try {
        const userRef = doc(db, 'users', userData.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
            await setDoc(userRef, {
                ...userData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                onboardingComplete: false,
            });
            console.log('User saved to Firestore');
        } else {
            await setDoc(userRef, {
                ...userData,
                updatedAt: serverTimestamp(),
            }, { merge: true });
            console.log('User updated in Firestore');
        }
    } catch (error) {
        console.error('Error saving user to Firestore:', error);
    }
};

export const updateUserProfile = async (uid: string, data: Partial<UserData>) => {
    try {
        const userRef = doc(db, 'users', uid);
        await setDoc(userRef, {
            ...data,
            updatedAt: serverTimestamp(),
        }, { merge: true });
        console.log('User profile updated');
    } catch (error) {
        console.error('Error updating profile:', error);
        throw error;
    }
};

// Unified Service (New Features)
export const userService = {
    async getUser(uid: string): Promise<UserData | null> {
        try {
            const docRef = doc(db, "users", uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                return docSnap.data() as UserData;
            }
            return null;
        } catch (error) {
            console.error("Error fetching user:", error);
            throw error;
        }
    },

    async saveNutritionPlan(uid: string, plan: any) {
        try {
            await setDoc(doc(db, "users", uid), {
                nutritionPlan: plan,
                updatedAt: Date.now() // Use Date.now() or serverTimestamp()
            }, { merge: true });
        } catch (error) {
            console.error("Error saving nutrition plan:", error);
            throw error;
        }
    },

    async addFoodLog(uid: string, log: Omit<FoodLog, "id" | "createdAt">) {
        try {
            // 1. Add to Logs Collection (Detailed History)
            const logsRef = collection(db, "users", uid, "logs");
            await addDoc(logsRef, {
                ...log,
                createdAt: Date.now()
            });

            // 2. Update Daily Aggregates (Fast Lookup)
            const dayRef = doc(db, "users", uid, "days", log.date);
            await setDoc(dayRef, {
                calories: increment(log.calories),
                protein: increment(log.protein),
                fat: increment(log.fat),
                carbs: increment(log.carbs),
                updatedAt: Date.now()
            }, { merge: true });

        } catch (error) {
            console.error("Error adding food log:", error);
            throw error;
        }
    },

    // Special method for "Edit Intake" to prevent negative drift
    // MODIFIED: No longer adds a log entry to history, only updates daily totals.
    async logManualAdjustment(uid: string, log: Omit<FoodLog, "id" | "createdAt">, newTotals: { calories: number, protein: number, fat: number, carbs: number }) {
        try {
            // 2. FORCE SET the daily totals (Healing any drift)
            const dayRef = doc(db, "users", uid, "days", log.date);
            await setDoc(dayRef, {
                calories: newTotals.calories,
                protein: newTotals.protein,
                fat: newTotals.fat,
                carbs: newTotals.carbs,
                updatedAt: Date.now()
            }, { merge: true });

        } catch (error) {
            console.error("Error adjusting intake:", error);
            throw error;
        }
    },

    async addExerciseLog(uid: string, log: { name: string, calories: number, duration: number, date: string, intensity?: string, exerciseType?: string }) {
        try {
            // 1. Add to Logs (as type: exercise)
            const logsRef = collection(db, "users", uid, "logs");
            await addDoc(logsRef, {
                ...log,
                type: 'exercise',
                createdAt: Date.now()
            });

            // 2. Update Daily Aggregates (caloriesBurned)
            const dayRef = doc(db, "users", uid, "days", log.date);
            await setDoc(dayRef, {
                caloriesBurned: increment(log.calories),
                exerciseDuration: increment(log.duration),
                updatedAt: Date.now()
            }, { merge: true });
        } catch (error) {
            console.error("Error adding exercise log:", error);
            throw error;
        }
    },

    async getFoodLogs(uid: string, date: string): Promise<FoodLog[]> {
        try {
            const logsRef = collection(db, "users", uid, "logs");
            const q = query(logsRef, where("date", "==", date));
            const querySnapshot = await getDocs(q);

            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as FoodLog));
        } catch (error) {
            console.error("Error fetching logs:", error);
            throw error;
        }
    },

    // Water Tracking & Daily Stats
    async getDailyStats(uid: string, date: string) {
        try {
            const docRef = doc(db, "users", uid, "days", date);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                return docSnap.data();
            }
            return null;
        } catch (error) {
            console.error("Error fetching daily stats:", error);
            return null;
        }
    },

    async getDailyWater(uid: string, date: string): Promise<number> {
        // ... legacy wrapper if needed, or replace usage
        const stats = await this.getDailyStats(uid, date);
        return stats?.water || 0;
    },

    async updateWaterIntake(uid: string, date: string, amount: number) {
        try {
            const docRef = doc(db, "users", uid, "days", date);
            await setDoc(docRef, {
                water: amount,
                updatedAt: Date.now()
            }, { merge: true });
        } catch (error) {
            console.error("Error updating water:", error);
            throw error;
        }
    }
};
