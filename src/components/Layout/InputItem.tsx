import { FormControl, FormErrorMessage, Input } from "@chakra-ui/react";
import React from "react";

type InputItemProps = {
  name: string;
  value?: string;
  placeholder?: string;
  type: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  mb?: number;
  bg?: string;
  size?: string;
};

const InputItem: React.FC<InputItemProps> = ({
  name,
  placeholder,
  value,
  type,
  onChange,
  mb,
  bg,
  size,
}) => {
  return (
    <Input
      name={name}
      placeholder={placeholder}
      aria-label={placeholder}
      value={value}
      required
      onChange={onChange}
      mb={mb}
      fontSize="10pt"
      _placeholder={{ color: "muted" }}
      _hover={{
        bg: "card",
        border: "1px solid",
        borderColor: "accent",
      }}
      _focus={{
        outline: "none",
        bg: "card",
        border: "1px solid",
        borderColor: "accent",
      }}
      bg={bg || "subtle"}
      size={size}
      type={type}
      borderRadius="10px"
    />
  );
};
export default InputItem;
