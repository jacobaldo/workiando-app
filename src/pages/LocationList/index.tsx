import Icon from "@expo/vector-icons/MaterialCommunityIcons.js";
import { StackScreenProps } from "@react-navigation/stack";
import LottieView from "lottie-react-native";
import React, { useContext } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  TouchableOpacity,
  View,
} from "react-native";
import { showMessage } from "react-native-flash-message";
import GooglePlacesTextInput from "react-native-google-places-textinput";
import { Text } from "react-native-paper";
import { API_KEY } from "../../../src/services/api";
import { analizingDirections } from "../../../src/utils/others";
import { colors } from "../../constants/colors";
import { ThemeContext } from "../../provider/ThemeProvider";
import { MyAppProps } from "../App/types";
import { useLocationList } from "./hooks";
import { styles } from "./styles";

const { width } = Dimensions.get("window");
interface Props extends StackScreenProps<MyAppProps, "LocationList"> {}
const LocationList = ({ navigation }: Props) => {
  const { theme } = useContext(ThemeContext);
  const {
    deleteUserLocation,
    confirmUserLocation,
    getByCurrentPosition,
    listAddresses,
    getLocation,
  } = useLocationList({ navigation });

  const renderItem = (item: any) => {
    let address = item.item;
    const current = address.current;

    return (
      <View key={address.formatted_address} style={styles.item}>
        <View style={styles.iconItem}>
          <Icon
            name={current ? "pin" : "pin-outline"}
            color={
              current ? colors.primary.primary100 : colors.primary.primary60
            }
            size={26}
          />
        </View>
        <TouchableOpacity
          onPress={() => confirmUserLocation(address, item.index)}
        >
          <View style={{ width: width - 155 }}>
            <Text
              style={[
                styles.title,
                {
                  color: current
                    ? colors.primary.primary100
                    : colors.neutral.neutral400,
                },
              ]}
            >
              {address?.formatted_address}
            </Text>
            <Text
              style={[
                styles.subTitle,
                {
                  color: current
                    ? colors.primary.primary40
                    : colors.neutral.neutral400,
                },
              ]}
            >
              {address?.city} - {address?.country}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            if (current) {
              showMessage({
                message: "Advertencia!!",
                description: "No se puede eliminar el seleccionado..",
                type: "info",
                icon: "info",
              });
            } else {
              deleteUserLocation(item.index);
            }
          }}
        >
          <View style={styles.deleteItem}>
            <Icon
              name={current ? "delete-off" : "delete"}
              color={
                current ? colors.primary.primary100 : colors.neutral.neutral400
              }
              size={26}
            />
          </View>
        </TouchableOpacity>
      </View>
    );
  };
  const itemSepartor = () => <View style={styles.separator} />;

  return (
    <View
      style={{
        ...styles.containerAdd,
        backgroundColor: theme.backgroundColor,
      }}
    >
      <GooglePlacesTextInput
        placeHolderText="Ingresa una dirección"
        fetchDetails={true}
        apiKey={API_KEY}
        languageCode="es"
        detailsFields={["formattedAddress", "location", "addressComponents"]}
        onPlaceSelect={({ details }) => {
          const jsonAdress = analizingDirections(details);
          navigation.navigate("SelectLocation", {
            data: jsonAdress,
            navigation: navigation,
          });
        }}
        style={{
          input: {
            borderRadius: 20,
            backgroundColor: theme.backgroundColor,
            borderColor: theme.textColor,
            color: theme.textColor,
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
            backgroundColor: theme.backgroundColor,
            width: "100%",
          },
        }}
      />

      <TouchableOpacity
        style={styles.currentLocation}
        onPress={getByCurrentPosition}
      >
        <View style={[styles.cicleMap]}>
          {getLocation ? (
            <ActivityIndicator
              animating={true}
              size={24}
              color={colors.primary.primary100}
            />
          ) : (
            <Icon
              name="navigation-variant"
              size={20}
              color={colors.primary.primary100}
            />
          )}
        </View>

        <Text style={styles.textUbicatios}>Ubicación Actual</Text>
      </TouchableOpacity>
      <FlatList
        data={listAddresses}
        renderItem={(item) => renderItem(item)}
        // keyExtractor={(address: any) => address?.index}
        ListEmptyComponent={
          <View>
            <LottieView
              source={require("../../assets/lottie/location.json")}
              resizeMode="contain"
              autoPlay
              loop
              style={styles.lottie}
            />
            <Text
              theme={theme}
              variant="bodyMedium"
              style={{ textAlign: "center" }}
            >
              Registra ubicacion donde desea encontrar trabajo
            </Text>
          </View>
        }
        ItemSeparatorComponent={itemSepartor}
      />
    </View>
  );
};

export default LocationList;
