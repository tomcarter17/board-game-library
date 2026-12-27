import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from "react-native";

import {
  DialogCloseButton,
  DialogHeader,
  dialogPanelClass,
  type DialogProps,
} from "./dialog-layout";
import { Text } from "./text";

/**
 * A dialog over the rest of the app. This is the iOS and Android version, on the system's own modal,
 * which handles Android's back button and keeps screen readers inside. dialog.web.tsx is the web's.
 */
export function Dialog({
  isOpen,
  onChangeOpen,
  title,
  description,
  icon,
  tone,
  isAlert = false,
  children,
}: DialogProps) {
  const close = () => onChangeOpen(false);

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}
    >
      {/* Without accessibilityViewIsModal, VoiceOver finds nothing in the dialog the second time it
          opens (React Native 0.88) */}
      <KeyboardAvoidingView
        behavior="padding"
        accessibilityViewIsModal
        className="flex-1 bg-black/50"
      >
        <ScrollView
          contentContainerClassName="grow items-center justify-center px-4 py-16"
          keyboardShouldPersistTaps="handled"
        >
          {/* Everyone else has the close button */}
          <Pressable
            accessible={false}
            className="absolute inset-0"
            onPress={() => !isAlert && close()}
          />
          <View className={`${dialogPanelClass} max-w-lg`}>
            <DialogHeader
              title={
                <Text role="heading" className="text-lg font-semibold">
                  {title}
                </Text>
              }
              description={description && <Text variant="muted">{description}</Text>}
              icon={icon}
              tone={tone}
            />
            {children}
            <DialogCloseButton onPress={close} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** What an alert dialog says. On the web, screen readers read it out when the dialog opens. */
export function DialogMessage({ children }: { children: ReactNode }) {
  return <View className="gap-3">{children}</View>;
}
