import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";
import { Alert, Linking } from "react-native";

export const useCurrentLocation = () => {
  const [latitude, setLatitude] = useState<number>(0);
  const [longitude, setLongitude] = useState<number>(0);

  const getCurrentPosition = useCallback(async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLatitude(location.coords.latitude);
      setLongitude(location.coords.longitude);
    } catch (error) {
      console.log("Error al obtener ubicación:", error);
    }
  }, []);

  const requestLocationPermission = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Activar Permisos!",
        "Por favor conceda los permisos de GPS",
        [
          {
            text: "Ir a configuración",
            onPress: () => Linking.openSettings(),
          },
          {
            text: "Cancelar",
            style: "cancel",
          },
        ],
        { cancelable: false }
      );
    } else {
      getCurrentPosition();
    }
  }, [getCurrentPosition]);

  useEffect(() => {
    requestLocationPermission();
  }, [requestLocationPermission]);

  return {
    latitude,
    longitude,
    setLongitude,
    setLatitude,
    requestLocationPermission,
  };
};
