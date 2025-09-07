import { useEffect, useState } from "react";
import { showMessage } from "react-native-flash-message";
import { useDispatch } from "react-redux";
import {
  deleteAddressSelected,
  getListAddresses,
  saveAddressSelected,
  saveLocationUser,
} from "../../provider/AddressAsyncStore";
import { SaveInitAddress } from "../../redux/InitAddress/AddressAcction";

import * as Location from "expo-location";
import { getAddress } from "../../../src/utils/geolocation";
import { LocationListProps } from "./types";

export const useLocationList = ({ navigation }: LocationListProps) => {
  const [listAddresses, setListAddresses] = useState<any>([]);
  const [getLocation, setGetLocation] = useState(false);
  const dispatch = useDispatch();

  const getAddresses = async () => {
    const listAddressesLocal = await getListAddresses();

    setListAddresses(listAddressesLocal);
  };

  const getByCurrentPosition = async () => {
    try {
      // 1. Solicitar permisos
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        showMessage({
          message: "Error!!",
          description: "Error en los permisos de ubicación",
          type: "danger",
          icon: "danger",
        });
        return;
      }

      // 2. Obtener ubicación
      setGetLocation(true);
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newAddress = await getAddress(position.coords);

      navigation.navigate("SelectLocation", {
        data: newAddress,
        navigation: navigation,
      });
    } catch (error) {
      setGetLocation(false);
      console.error("Error obteniendo ubicación:", error);
    }
    // const resLocation = await locationPermissions();
    // if (resLocation === "granted") {
    //   setGetLocation(true);
    //   getPosition(
    //     async (position) => {
    //       const address = await getAddress(position.coords);
    //       setGetLocation(false);
    //       console.log("www", address);

    //       if (address) {
    //         navigation.navigate("SelectLocation", {
    //           data: address,
    //           navigation: navigation,
    //         });
    //       }
    //     },
    //     (error) => {
    //       setGetLocation(false);

    //       console.log(error);
    //     },
    //     { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    //   );
    // } else {
    //   showMessage({
    //     message: "Error!!",
    //     description: "Error en los permisos de ubicacion",
    //     type: "danger",
    //     icon: "danger",
    //   });
    // }
  };

  const confirmUserLocation = async (address: any, index: number) => {
    await saveLocationUser(address);
    await saveAddressSelected(index);
    dispatch(SaveInitAddress(address));
    navigation.goBack();
  };

  const deleteUserLocation = async (index: number) => {
    await deleteAddressSelected(index);
    getAddresses();
  };

  useEffect(() => {
    getAddresses();
  }, []);
  return {
    deleteUserLocation,
    confirmUserLocation,
    getByCurrentPosition,
    listAddresses,
    getLocation,
  };
};
