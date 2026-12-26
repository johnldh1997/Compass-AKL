// --- What's New Popup ---
// Shown once after an update. For each update worth announcing: change WHATS_NEW_ID and rewrite
// 'whatsNew.body' (en and ko) in translations.ts.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
import { Alert } from 'react-native';
import { useSettings } from '../context/SettingsContext';
import { useTranslation } from '../i18n/useTranslation';

const WHATS_NEW_ID = '2026-12-26';
const STORAGE_KEY = 'auckland-transit:whats-new-seen';

export default function WhatsNewPopup() {
  const { loading } = useSettings();
  const t = useTranslation();

  useEffect(() => {
    // Waits for the saved settings so the popup is in the chosen language.
    if (loading) return;
    AsyncStorage.getItem(STORAGE_KEY).then((seen) => {
      if (seen === WHATS_NEW_ID) return;
      // Marked as seen only once dismissed, so closing the app over it doesn't lose it.
      const markSeen = () => AsyncStorage.setItem(STORAGE_KEY, WHATS_NEW_ID);
      Alert.alert(t('whatsNew.title'), t('whatsNew.body'), [{ text: t('whatsNew.ok'), onPress: markSeen }], {
        onDismiss: markSeen,
        cancelable: true,
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  return null;
}
