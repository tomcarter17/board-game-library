import { type ComponentRef, type ReactNode, useEffect, useEffectEvent, useRef } from "react";
import { Platform, View } from "react-native";

import { cn } from "../lib/utils";

interface FormProps {
  className?: string;
  children: ReactNode;
  onSubmit: () => void;
}

// The part of the browser's form element used here. This package has no DOM types
interface FormElement {
  addEventListener: (type: "submit", listener: (event: SubmitEvent) => void) => void;
  removeEventListener: (type: "submit", listener: (event: SubmitEvent) => void) => void;
}

interface SubmitEvent {
  preventDefault: () => void;
}

/**
 * Groups a form's fields. On the web it's a real form element, which password managers look for.
 *
 * The submit button and each field's onSubmitEditing (the Enter key) must call the same function.
 * onSubmit here is for when something else submits the form, such as a password manager.
 */
export function Form({ className, children, onSubmit }: FormProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const submit = useEffectEvent(onSubmit);

  useEffect(() => {
    if (Platform.OS !== "web") return undefined;

    const form = ref.current as unknown as FormElement;
    const handleSubmit = (event: SubmitEvent) => {
      // Or the browser would load the page again
      event.preventDefault();
      submit();
    };
    form.addEventListener("submit", handleSubmit);
    return () => form.removeEventListener("submit", handleSubmit);
  }, []);

  return (
    <View ref={ref} role={Platform.select({ web: "form" })} className={cn("gap-5", className)}>
      {children}
    </View>
  );
}
