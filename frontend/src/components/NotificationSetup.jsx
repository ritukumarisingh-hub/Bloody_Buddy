
import { useEffect } from "react";

function NotificationSetup({ userId }) {

  useEffect(() => {

    if (!userId) return;

    window.OneSignalDeferred =
      window.OneSignalDeferred || [];

    window.OneSignalDeferred.push(
      async function (OneSignal) {

        await OneSignal.init({
          appId: import.meta.env.VITE_ONESIGNAL_APP_ID,
          allowLocalhostAsSecureOrigin: true
        });

        // Associate the logged-in user with OneSignal
        await OneSignal.login(userId);

        await OneSignal.Notifications
          .requestPermission();

      }
    );

  }, [userId]);

  return null;
}

export default NotificationSetup;
