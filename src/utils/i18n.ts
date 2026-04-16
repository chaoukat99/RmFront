import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager } from 'react-native';
import * as Updates from 'expo-updates';

const resources = {
    en: {
        translation: {
            "welcome": "Welcome to Rm Tawssil",
            "login": "Login",
            "register": "Register",
            "email": "Email",
            "password": "Password",
            "deliveries": "Deliveries",
            "transporters": "Transporters",
            "profile": "Profile",
            "search": "Search",
            "create_delivery": "Add New Delivery",
            "status": "Status",
            "from": "From",
            "to": "To",
            "weight": "Weight",
            "price": "Price",
            "notifications": "Notifications",
            "dashboard": "Dashboard",
            "logout": "Logout",
            "settings": "Settings",
        }
    },
    fr: {
        translation: {
            "welcome": "Bienvenue sur Rm Tawssil",
            "login": "Connexion",
            "register": "S'inscrire",
            "email": "E-mail",
            "password": "Mot de passe",
            "deliveries": "Expéditions",
            "transporters": "Transporteurs",
            "profile": "Profil",
            "search": "Rechercher",
            "create_delivery": "Nouvelle expédition",
            "status": "Statut",
            "from": "Origine",
            "to": "Destination",
            "weight": "Poids",
            "price": "Prix",
            "notifications": "Notifications",
            "dashboard": "Tableau de bord",
            "logout": "Se déconnecter",
            "settings": "Paramètres",
        }
    },
    ar: {
        translation: {
            "welcome": "مرحباً بك في رم توصيل",
            "login": "تسجيل الدخول",
            "register": "إنشاء حساب",
            "email": "البريد الإلكتروني",
            "password": "كلمة المرور",
            "deliveries": "الشحنات",
            "transporters": "الناقلون",
            "profile": "الملف الشخصي",
            "search": "بحث",
            "create_delivery": "شحنة جديدة",
            "status": "الحالة",
            "from": "من",
            "to": "إلى",
            "weight": "الوزن",
            "price": "السعر",
            "notifications": "الإشعارات",
            "dashboard": "لوحة التحكم",
            "logout": "تسجيل الخروج",
            "settings": "الإعدادات",
        }
    }
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: "fr", // Default to French as requested context implies Morocco/Europe
        fallbackLng: "fr",
        interpolation: {
            escapeValue: false
        }
    });

export const changeLanguage = async (lng: string) => {
    await i18n.changeLanguage(lng);
    const isRTL = lng === 'ar';
    if (I18nManager.isRTL !== isRTL) {
        I18nManager.allowRTL(isRTL);
        I18nManager.forceRTL(isRTL);
        // On real devices, often requires a reload to apply RTL layouts correctly
        if (!__DEV__) {
            Updates.reloadAsync();
        }
    }
};

export default i18n;
