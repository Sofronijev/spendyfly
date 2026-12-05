import { EventEmitter, type IEventEmitter, type KeyboardTypeOptions } from "react-native";

export type PromptOptions = {
  defaultValue?: string;
  keyboardType?: KeyboardTypeOptions;
  placeholder?: string;
  validator?: (text: string) => boolean;
};

export type PromptButtons = {
  label: string;
  onPress?: (value?: string) => void;
  type?: "default" | "cancel" | "destructive";
  disabled?: boolean;
};

export type Prompt = {
  title: string;
  message?: string;
  callbackOrButtons?: ((text: string) => void) | PromptButtons[];
  defaultValue: string;
  keyboardType: KeyboardTypeOptions;
  placeholder: string;
  validator: (text: string) => boolean;
};

type AlertEvents = {
  prompt: [Prompt];
  dismiss: [];
};

// Typed via the interface: the class signature requires the optional `context` arg.
export const AlertEmitter: IEventEmitter<AlertEvents> = new EventEmitter<AlertEvents>();

const prompt = (
  title: string,
  message?: string | null,
  callbackOrButtons?: ((text: string) => void) | PromptButtons[],
  options?: PromptOptions
) => {
  const {
    defaultValue = "",
    keyboardType = "default",
    placeholder = "",
    validator = () => true,
  } = options || {};
  AlertEmitter.emit("prompt", {
    title,
    message: message ?? undefined,
    callbackOrButtons,
    defaultValue,
    keyboardType,
    placeholder,
    validator,
  });
};

const dismiss = () => {
  AlertEmitter.emit("dismiss");
};

const AlertPrompt = {
  prompt,
  dismiss,
};

export default AlertPrompt;
