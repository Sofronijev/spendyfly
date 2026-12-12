import React, { useState } from "react";
import { Keyboard, Platform, StyleSheet, TextStyle, TouchableOpacity, View } from "react-native";
import DateTimePicker, { DateTimePickerChangeEvent } from "@react-native-community/datetimepicker";
import { startOfDay } from "date-fns";
import {
  calendarDateFormat,
  formatIsoDate,
  formatTime,
  getFormattedDate,
} from "modules/timeAndDate";
import colors from "constants/colors";
import FontAwesome from "@react-native-vector-icons/fontawesome/static";
import ShadowBoxView from "components/ShadowBoxView";
import Label from "components/Label";
import AntDesign from "@react-native-vector-icons/ant-design/static";

const isIosDevice = Platform.OS === "ios";

type DatePickerInputProps = {
  date: Date;
  maximumDate?: Date;
  minimumDate?: Date;
  onDateSelect?: (selectedDate: string) => void;
  style?: TextStyle;
  hideTime?: boolean;
};

const DatePickerInput: React.FC<DatePickerInputProps> = ({
  date,
  maximumDate,
  minimumDate,
  onDateSelect,
  hideTime,
}) => {
  const value = date || new Date();
  const [showDate, setShowDate] = useState(isIosDevice);
  const [showTime, setShowTime] = useState(isIosDevice && !hideTime);

  const onChangeDate = (_event: DateTimePickerChangeEvent, selectedDate: Date) => {
    const normalized = hideTime ? startOfDay(selectedDate) : selectedDate;
    setShowDate(isIosDevice);
    if (typeof onDateSelect === "function") onDateSelect(formatIsoDate(normalized));
  };

  const onChangeTime = (_event: DateTimePickerChangeEvent, selectedDate: Date) => {
    setShowTime(isIosDevice);
    if (typeof onDateSelect === "function") onDateSelect(formatIsoDate(selectedDate));
  };

  // Android dialog closes on Cancel too, so state must follow
  const onDismissDate = () => setShowDate(isIosDevice);
  const onDismissTime = () => setShowTime(isIosDevice);

  const showCalendar = () => {
    Keyboard.dismiss();
    setShowDate(true);
  };
  const showClock = () => {
    Keyboard.dismiss();
    setShowTime(true);
  };
  // BUG - IOS BUG - Calendar for IOS doesn't look good
  return (
    <View>
      {!isIosDevice && (
        <View style={styles.container}>
          <ShadowBoxView style={styles.flex}>
            <TouchableOpacity onPress={showCalendar} style={styles.row}>
              <FontAwesome name='calendar' size={24} color={colors.greenMint} />
              <Label>{getFormattedDate(value, calendarDateFormat)}</Label>
            </TouchableOpacity>
          </ShadowBoxView>
          {!hideTime && (
            <ShadowBoxView style={styles.flex}>
              <TouchableOpacity onPress={showClock} style={styles.row}>
                <AntDesign name='clock-circle' size={24} color={colors.greenMint} />
                <Label>{formatTime(value)}</Label>
              </TouchableOpacity>
            </ShadowBoxView>
          )}
        </View>
      )}
      {showDate && (
        <DateTimePicker
          value={value}
          mode={isIosDevice && !hideTime ? "datetime" : "date"}
          onValueChange={onChangeDate}
          onDismiss={onDismissDate}
          maximumDate={maximumDate}
          minimumDate={minimumDate}
        />
      )}
      {showTime && !isIosDevice && !hideTime && (
        <DateTimePicker
          value={value}
          mode='time'
          is24Hour
          onValueChange={onChangeTime}
          onDismiss={onDismissTime}
          maximumDate={maximumDate}
          minimumDate={minimumDate}
        />
      )}
    </View>
  );
};

export default DatePickerInput;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    columnGap: 16,
  },
  flex: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    gap: 8,
  },
});
