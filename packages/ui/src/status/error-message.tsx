import { type ReactNode, useState } from "react";

import { Button } from "../components/button";
import { Text } from "../components/text";
import { StatusMessage } from "./status-message";

interface ErrorMessageProps {
  icon: ReactNode;
  homeLink: ReactNode;
  // Loads the page again. If that works, the app replaces this message with the page
  onRetry: () => Promise<void>;
}

/**
 * For pages that fail to load or crash. Doesn't take the error, on purpose: technical details don't
 * help the reader and could give something away.
 */
export function ErrorMessage({ icon, homeLink, onRetry }: ErrorMessageProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  const retry = async () => {
    setIsRetrying(true);
    await onRetry();
    setIsRetrying(false);
  };

  return (
    <StatusMessage
      title="Something went wrong"
      description="We couldn't load this page. Try again, and if it still doesn't work, come back in a few minutes."
      icon={icon}
      actions={
        <>
          <Button onPress={retry} loading={isRetrying}>
            <Text>Try again</Text>
          </Button>
          {homeLink}
        </>
      }
    />
  );
}
