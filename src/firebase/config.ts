import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
    databaseURL: "https://studio-self-admin-default-rtdb.firebaseio.com/",
    // Add other Firebase config if needed
};

const app = initializeApp(firebaseConfig);
export const database = getDatabase(app); 