export const enableNotification = async(userId) => {
    try {

        if (!userId) {
            console.log("User ID not found");
            return;
        }

        window.OneSignalDeferred =
            window.OneSignalDeferred || [];

        window.OneSignalDeferred.push(
            async function(OneSignal) {

                // Associate MongoDB user ID
                await OneSignal.login(String(userId));

                // Request notification permission
                const permission =
                    await OneSignal.Notifications.requestPermission();

                console.log("Notification permission:", permission);

            }
        );

    } catch (error) {
        console.log("Notification error:", error);
    }
};