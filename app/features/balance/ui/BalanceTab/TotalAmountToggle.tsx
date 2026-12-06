import React, { FC } from "react";
import VisibilityToggleIcon from "components/VisibilityToggleIcon";
import { useGetShowTotalAmount, useSetShowTotalAmount } from "app/queries/user";

type Props = {
  size?: number;
};

const TotalAmountToggle: FC<Props> = ({ size }) => {
  const { showTotalAmount } = useGetShowTotalAmount();
  const { setShowTotalAmount } = useSetShowTotalAmount();

  const onIsVisiblePress = (isVisible: boolean) => {
    setShowTotalAmount(isVisible);
  };

  return (
    <VisibilityToggleIcon isVisible={showTotalAmount} onPress={onIsVisiblePress} size={size} />
  );
};

export default TotalAmountToggle;
