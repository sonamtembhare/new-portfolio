
const config = {
    BACKEND_URL:
        process.env.NEXT_PUBLIC_NODE_ENV === "development"
            ? process.env.NEXT_PUBLIC_BACKEND_LOCAL_URL
            : process.env.NEXT_PUBLIC_BACKEND_LIVE_URL,

    NODE_ENV:
        process.env.NEXT_PUBLIC_NODE_ENV === "development"
            ? "development"
            : "production",

};

export default config;
