// Configuración compartida de Firebase para Astro Souvenir (Plan Spark)
// Nota: En Firebase, esta configuración de cliente es pública por diseño;
// la seguridad está garantizada por Firestore Security Rules (firestore.rules)
// y los Dominios Autorizados en Firebase Authentication.

export const ASTRO_FIREBASE_CONFIG = {
  apiKey: "AIzaSyB1_Q2VRu7WV-WE-E-O4VH6BT5caF4VMIw",
  authDomain: "astro-souvenir.firebaseapp.com",
  projectId: "astro-souvenir",
  storageBucket: "astro-souvenir.firebasestorage.app",
  messagingSenderId: "277795417577",
  appId: "1:277795417577:web:2c6191a76807b2338baf78",
} as const;
