import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import {Ionicons, FontAwesome} from "@expo/vector-icons";
import { Colors } from "../styles/colors";

interface HeaderProps extends React.PropsWithChildren {
  reloadGame: () => void;
  pauseGame: () => void;
  isPaused: boolean;
}
export default function Header({ reloadGame, pauseGame, isPaused, children }: HeaderProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={reloadGame}>
        <Ionicons name="reload-circle" size={35} color={Colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity onPress={pauseGame}>
        <FontAwesome name={isPaused ? "play-circle" : "pause-circle"} size={35} color={Colors.primary} />
      </TouchableOpacity>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 0.05,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderColor: Colors.primary,
    borderWidth: 12,
    borderBottomWidth: 0,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: Colors.background,
    padding: 15,
  }
})
