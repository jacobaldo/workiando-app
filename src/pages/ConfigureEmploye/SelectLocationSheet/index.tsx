import React, { useContext } from "react";
import { Modal, Pressable, SafeAreaView, View } from "react-native";
import GooglePlacesTextInput from "react-native-google-places-textinput";
import MapView, { Marker } from "react-native-maps";
import { Text } from "react-native-paper";
import { Button } from "../../../../src/components/Button";
import { API_KEY } from "../../../../src/services/api";
import { analizingDirections } from "../../../../src/utils/others";
import { HeaderBottomSheet } from "../../../components/2.Molecules/HeaderBottomSheet";
import { ThemeContext } from "../../../provider/ThemeProvider";
import { useSelectLocationSheet } from "./hooks";
import { styles } from "./style";

export const SelectLocationSheet = ({
  isOpen,
  setIsOpen,
  address,
  setAddress,
}: any) => {
  const { theme } = useContext(ThemeContext);
  const { newCoords, regionAddress, setRegionAddress } = useSelectLocationSheet(
    {
      isOpen,
      setIsOpen,
      address,
      setAddress,
    }
  );
  const handlePlaceSelect = (place: any) => {
    console.log("Selected place:", place);
  };
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isOpen}
      onRequestClose={() => setIsOpen(false)}
    >
      <View style={styles.container}>
        <Pressable onPress={() => setIsOpen(false)} style={styles.touchable} />
        <SafeAreaView
          style={{
            ...styles.body,
            backgroundColor: theme.backgroundbottomShet,
          }}
        >
          <HeaderBottomSheet
            title="Seleciona ubicacion del anuncio"
            setIsOpen={setIsOpen}
          />
          <View style={{ alignItems: "center", padding: 16 }}>
            <GooglePlacesTextInput
              placeHolderText="Ingresa una dirección"
              fetchDetails={true}
              apiKey={API_KEY}
              languageCode="es"
              detailsFields={[
                "formattedAddress",
                "location",
                "viewport",
                "photos",
              ]}
              onPlaceSelect={async ({ details }) => {
                const jsonAdress = await analizingDirections(details);
                const dataJson = {
                  ...jsonAdress,
                  latitude: details?.location?.latitude,
                  longitude: details?.location?.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                };

                setRegionAddress(dataJson);
              }}
              style={{
                input: {
                  borderRadius: 20,
                  backgroundColor: "transparent",
                  borderColor: theme.textColor,
                  color: theme.textColor,
                  overflow: "hidden",
                },
                suggestionsContainer: {
                  backgroundColor: theme.backgroundColor,
                  position: "absolute",
                  width: "100%",

                  top: 50,
                  zIndex: 10,
                },
                suggestionText: {
                  main: { color: theme.textColor },
                },
                container: {
                  width: "100%",
                },
              }}
            />
          </View>

          <View style={styles.flex1}>
            {regionAddress && (
              <MapView
                style={styles.flex1}
                initialRegion={regionAddress}
                showsUserLocation={true}
                showsMyLocationButton={true}
                showsCompass={true}
                region={regionAddress}
                toolbarEnabled={false}
                onRegionChangeComplete={(regionChange: any) => {
                  newCoords({
                    coordinate: {
                      longitude: regionChange.longitude,
                      latitude: regionChange.latitude,
                    },
                  });
                  setRegionAddress(regionChange);
                  //   setNewLocation(regionChange);
                }}
                // onRegionChange={e => {
                //   setNewLocation(e);
                // }}
              >
                <Marker draggable coordinate={regionAddress} />
              </MapView>
            )}
          </View>
          <Text style={{ padding: 8 }} theme={theme} variant="titleMedium">
            {address?.street}
          </Text>
          <View
            style={{
              ...styles.containerInput,
              // backgroundColor: theme.backgroundColor,
            }}
          >
            <Button
              type="primary"
              btnText={"Confirmar Ubicacion"}
              onPress={() => setIsOpen(false)}
            />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};
