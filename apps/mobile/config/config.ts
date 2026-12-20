const config = {
  API_URL:
    process.env.EXPO_PUBLIC_NODE_ENV === "development"
      ? process.env.EXPO_PUBLIC_LOCAL_API_URL
      : process.env.EXPO_PUBLIC_LIVE_API_URL,
  NODE_ENV:
    process.env.EXPO_PUBLIC_NODE_ENV === "development"
      ? "development"
      : "production",
};

export default config;
