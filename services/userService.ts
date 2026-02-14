import { db } from '@/config/firebaseConfig';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

interface UserData {
    uid: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
    photoUrl?: string | null;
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
        // Don't block the UI flow if firestore fails, but maybe log it to a service
    }
};
