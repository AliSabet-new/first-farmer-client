const TOKEN_COOKIE_NAME = "tokens";

export const getAuthToken = (): string | undefined => {
  if (typeof document === "undefined") {
    return undefined;
  }

  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${TOKEN_COOKIE_NAME}=([^;]*)`),
  );

  if (!match?.[1]) {
    return undefined;
  }

  return decodeURIComponent(match[1]);
};
