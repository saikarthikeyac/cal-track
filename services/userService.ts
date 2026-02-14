import { db } from '@/config/firebaseConfig';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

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
}

export interface NutritionPlan {
    calories: number;
    protein: number; // in grams
    carbs: number; // in grams
    fat: number; // in grams
    water: number; // in liters
    fitnessGoal: string;
    workoutPlan: string; // Summary or detailed string
    generatedAt: any; // Timestamp
}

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

export const saveNutritionPlan = async (uid: string, plan: NutritionPlan) => {
    try {
        const userRef = doc(db, 'users', uid);
        await setDoc(userRef, {
            nutritionPlan: {
                ...plan,
                generatedAt: serverTimestamp(),
            },
            updatedAt: serverTimestamp(),
        }, { merge: true });
        console.log('Nutrition plan saved');
    } catch (error) {
        console.error('Error saving nutrition plan:', error);
        throw error;
    }
};

export const getUserData = async (uid: string): Promise<UserData | null> => {
    try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
            return userSnap.data() as UserData;
        }
        return null;
    } catch (error) {
        console.error("Error getting user data:", error);
        return null;
    }
};

export const checkUserOnboardingStatus = async (uid: string): Promise<boolean> => {
    try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
            const data = userSnap.data();
            // User is onboarded ONLY if they have a nutrition plan
            return data.onboardingComplete === true && !!data.nutritionPlan;
        }
        return false;
    } catch (error) {
        console.error('Error checking onboarding status:', error);
        return false;
    }
};
