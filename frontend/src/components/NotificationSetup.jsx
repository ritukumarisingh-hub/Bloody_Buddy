
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function NotificationSetup() {

  const [userId, setUserId] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));  
    if(userId !== user?._id) {  
      setUserId(user?._id);
    }
  },[location.pathname]);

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
