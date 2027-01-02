import { useEffect } from "react";

function NotificationSetup() {

    useEffect(() => {

        window.OneSignalDeferred =
            window.OneSignalDeferred || [];

        window.OneSignalDeferred.push(
            async function (OneSignal) {

                await OneSignal.init({
                    appId: import.meta.env.VITE_ONE_SIGNAL_APP_ID,
                    allowLocalhostAsSecureOrigin: true
                });

                console.log("OneSignal initialized");

            }
        );

    }, []);

    return null;
}

export default NotificationSetup;