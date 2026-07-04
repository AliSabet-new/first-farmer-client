const ACCESS_COOKIE_NAMES = [
  process.env.NEXT_PUBLIC_AUTH_ACCESS_COOKIE_NAME?.trim(),
  "x-auth-access",
  "tokens",
].filter((name): name is string => Boolean(name));

const getCookieValue = (cookieName: string): string | undefined => {
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${cookieName}=([^;]*)`),
  );

  if (!match?.[1]) {
    return undefined;
  }

  return decodeURIComponent(match[1]);
};

export const getAuthToken = (): string | undefined => {
  if (typeof document === "undefined") {
    return undefined;
  }

  for (const cookieName of ACCESS_COOKIE_NAMES) {
    const value = getCookieValue(cookieName);
    if (value) {
      return value;
    }
  }

  return undefined;
};
